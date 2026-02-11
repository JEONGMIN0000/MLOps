import axios from "axios";
import { 
    mapRFData, //강우데이터 매핑해서 object => list 로 재가공
    mapWeatherData,  //기상데이터 매핑 object => list로 재가공
    mapDischargheData, // 방류량 데이터 매핑해서 object => list로 재가공
   } from "./common"


   import { 
    getTimezoneOffset, // dateutc를 timezone offset으로 변환해서 리턴
    getDischargeChartOptBase,//방류 패턴 차트 옵션 베이스 
    getDischargeSeries,//방류 패턴 차트 옵션 series 반환
    getWLChartSeries,//댐 / 하류 수위에 따른 수위 시리즈 구하기
    getRFMinChartOpt, //시간대별 평균 강우량 차트 시리즈 구하기
    getRFMinChartBase,// 평균강우량 차트 옵션 베이스
    damWLChartBase,//댐 수위 차트 옵션 베이스
    getInflowSeries,//댐유입량 차트 시리즈 반환
    damInflowChartBase, //댐 유입량 차트 옵션 베이스
    getWeatherAreaChartOpt,
    getRFAreaChartOpt,
    obsRFChartBase,//관측소별 강우량 차트 옵션 베이스
    obsWeatherChartBase,//관측소별 온습도 차트 옵션 베이스
    getMainChartBaseOpt
  } from "./chart"

const url_base = "http://127.0.0.1:8000"

function getCodeError(e){
    return {
        code : "fail",
        data : e
    }
}
function getCodeSuccess(data){
    return {
        code : "success",
        data : data
    }
}
export async function getModelOBSData (modelIdx) { //모델에 등록된 관측소 데이터 호출
    let url = url_base + "/callSimInput"
    let result = (await axios
        .get(url, {
            params: { modelIdx: modelIdx },
        }).catch((e) => {             
            return getCodeError(e)
        }))

    const damInputInfo = result.data;
    let rfCol = [{ idx_area: 0, name_area: "신평" }];//강우 검색용 지역데이터
    let weatherCol = [{ idx_area: 0, name_area: "" }];//날씨 검색용 지역데이터 

    for (let i = 0; i < damInputInfo.length; i++) {
        const item = damInputInfo[i];
        if (item.type_data === "rf") {
            rfCol.push(item);
        } else if (item.type_data === "weather") {
            weatherCol.push(item);
        }
    }
    const rfOBS = rfCol.slice(1, rfCol.length);
    const weatherOBS = weatherCol.slice(1, weatherCol.length);
    const data = {
        rfOBS : rfOBS,
        weatherOBS : weatherOBS
    }
    return getCodeSuccess(data)
}

export function getForecastBaseTime(forecastBaseTime){ // 예보 기준시 세팅 함수
    /* 예보 기준시 선택 시작 */
    const now = new Date();//현재시간
    const hourNow = now.getHours();
    const tt = [2, 5, 8, 11, 14, 17, 20, 23];

    //현재 시간에 가장 근접하면서 현재시간의 이전 시간대를 찾는다.
    let closest = -1;
    for (let i = 0; i < tt.length; i++) {
      if (tt[i] < hourNow) {
        closest = i;
      } else {
        break; // 더 큰 값이 나오면 루프 종료
      }
    }
    return forecastBaseTime[closest];
}

export async function getInputData(data){ // Input 데이터 세팅 함수
    let url = url_base + "/search"
    
    let result = (await axios
        .post(url, data).catch((e) => {             
            return getCodeError(e)
        }))

    const searched_data = result.data;
    console.log(searched_data)
    let rfData = {} //관측소별 강우 데이터
    let weatherData = {} //관측소별 기상 데이터
    let dischargeData = {} // 댐 방류량 데이터
    // this.handleRFData("dam", this.rfData);

    //강우 데이터 저장
    rfData = searched_data.rf;
    mapRFData (rfData)

    //기상 데이터 저장
    weatherData = searched_data.weather;
    mapWeatherData (weatherData)

    //방류데이터 저장
    dischargeData = searched_data.discharge;
    mapDischargheData (dischargeData)

    /* -------------------- 차트 설정 시작 -------------------- */
    
    // 지역별 평균 강우량 차트 옵션 
    const dateutc = rfData[5].list[0].time; //2029-00-00 12:32 -> 연월일시분초단위로 쪼개야함
    let starttime_chart = getTimezoneOffset(dateutc)//xaxis 시작 시간(Date.UTC 객체로 치환)

    const rf_data = rfData[0] // 지역별 강우 차트의 초기값
    const rf_area_chartseries = getRFAreaChartOpt (rf_data) //강우 차트 시리즈 옵션

    let obs_rf_chart_opt_base = obsRFChartBase()
    obs_rf_chart_opt_base.series = [rf_area_chartseries]
    obs_rf_chart_opt_base.plotOptions.column.pointStart = starttime_chart //평균강우량 x축 시작점 세팅
    
    //지역별 기상 정보 차트 옵션 설정
    const weatherChartOpt = getWeatherAreaChartOpt (weatherData[0])
    let obs_weather_chart_opt_base = obsWeatherChartBase()    
    obs_weather_chart_opt_base.series = weatherChartOpt
    
    obs_weather_chart_opt_base.plotOptions.column.pointStart = starttime_chart
    obs_weather_chart_opt_base.plotOptions.line.pointStart = starttime_chart

    
    /* -------------------- 차트 설정 끝 -------------------- */

    // const parsedData = {
    //     rf : rfData,
    //     weather : weatherData,
    //     discharge : dischargeData,
    //     starttime_chart : starttime_chart,
    //     rf_area_chartseries : rf_area_chartseries,
    //     weatherChartOpt : weatherChartOpt
    // }

    const parsedData = {
        rf : rfData,
        weather : weatherData,
        discharge : dischargeData,
        obs_rf_chart_opt : obs_rf_chart_opt_base,
        obs_weather_chart_opt : obs_weather_chart_opt_base
    }

    return getCodeSuccess(parsedData)
}

export async function runDamModel(data, dam, simTime){ // 댐 모델 돌리는 함수
    let url = url_base + "/runmodel"

    let result = (await axios
        .post(url, data).catch((e) => {             
            return getCodeError(e)
        }))    
    const modelResult = result.data;//모델 수행 결과

    /* ------------ 차트의 시간 관련 세팅 시작 ------------ */
    let sim_starttime = modelResult[0].time[0];  //차트 시작시간
    let starttime_chart = getTimezoneOffset(sim_starttime) //차트 시작시간 timezone offset으로 변환
    
    let starttime_simul = modelResult[0].time[modelResult[0].time.length - simTime]//모의 기준시간
    starttime_simul = getTimezoneOffset(starttime_simul)//모의 기준시간 timezone offset으로 변환
    /* ------------ 차트의 시간 관련 세팅 종료 ------------ */
    

    /* ------------ 시간대별 평균 강우량 차트 시리즈 데이터 저장 시작 ------------ */

    const case_data = getRFMinChartOpt(dam.rfData)
    let rf_min_chart_base = getRFMinChartBase()
    rf_min_chart_base.series = [case_data]
    rf_min_chart_base.plotOptions.column.pointStart = starttime_chart //평균강우량 x축 시작점 세팅

    /* ------------ 시간대별 평균 강우량 차트 시리즈 데이터 저장 종료 ------------ */


    let wl_seriesData = []//댐 수위 차트 시리즈 데이터

    let dam_wl_chart_base = damWLChartBase()//댐 수위 차트 옵션 베이스
    let discharge_chart_base = getDischargeChartOptBase()// 방류량 차트 옵션 베이스
    discharge_chart_base.plotOptions.spline.pointStart = starttime_chart //방류 차트 x축 시작점 세팅    
    discharge_chart_base.xAxis.plotLines[0].value = starttime_simul//방류차트의 모의 기준시점 세팅


    for (let i = 0; i < modelResult.length; i++){//방류 시나리오 갯수만큼 반복

      const discharge_item = modelResult[i].discharge//방류시나리오
      const title = dam.dischargeData[i].title//방류시나리오 제목

      // 방류량 옵션의 series(데이터) 설정
      const discharge_series_data = getDischargeSeries(discharge_item, i, title)
      discharge_chart_base.series.push(discharge_series_data)

      //댐 / 하류 수위에 따른 수위 시리즈 구하기
      const case_data = getWLChartSeries('dam', modelResult, i, NaN)
      wl_seriesData.push(case_data);//댐 수위 시리즈 추가
    }

    /* --------------- 댐 수위 차트 세팅 시작 --------------- */

    dam_wl_chart_base.series = wl_seriesData//댐 수위 차트 옵션에 시리즈 데이터 반영
    dam_wl_chart_base.plotOptions.spline.pointStart = starttime_chart //방류 차트 x축 시작점 세팅
    dam_wl_chart_base.xAxis.plotLines[0].value = starttime_simul //유입량 모의 기준시점 세팅 
    
    /* --------------- 댐 수위 차트 세팅 종료 --------------- */

    /* --------------- 댐 유입량 차트 세팅 시작 --------------- */
    const inflow = modelResult[0].inflow.slice(480)
    
    let inflow_chartOpt =  damInflowChartBase() //유입량 차트 옵션 베이스

    inflow_chartOpt.series = [getInflowSeries(inflow)] // 유입량 시리즈 데이터 세팅
    inflow_chartOpt.plotOptions.spline.pointStart = starttime_chart // x축 시작점 (그래프 시작시간) 세팅
    inflow_chartOpt.xAxis.plotLines[0].value = starttime_simul //유입량 모의 기준시점 세팅 
    /* --------------- 댐 유입량 차트 세팅 종료 --------------- */

    const simResult = {
        modelResult : modelResult, // 모델 예측 결과
        rf_min_chart_opt : rf_min_chart_base, // 평균강우량 차트 옵션
        wl_chart_opt : dam_wl_chart_base, // 수위 모의결과 차트 옵션
        inflow_chart_opt : inflow_chartOpt, //유입량 모의 결과 차트 옵션
        discharge_chart_opt : discharge_chart_base //방류 시나리오 차트 옵션
    }

    return getCodeSuccess(simResult)
}

export async function runMainModel(data, main, mainAreaList, simTime){// 하류 모델 돌리는 함수
    let url = url_base + "/runMainmodel"

    let result = (await axios
        .post(url, data).catch((e) => {             
            return getCodeError(e)
        }))    
    const modelResult = result.data;//모델 수행 결과

    console.log(modelResult)          

    // const godal_origin = modelResult.pop()
    // console.log(godal_origin)


    /* ------------ 차트의 시간 관련 세팅 시작 ------------ */

    let sim_starttime = modelResult[0].time[0]; //차트 시작시간
    let starttime_chart = getTimezoneOffset(sim_starttime)// 차트 시작시간 timezone offset으로 변환

    
    //시뮬레이션 시작시간
    let simStarttime = modelResult[0].time[modelResult[0].time.length - simTime] //모의 시작시간
    simStarttime = getTimezoneOffset(simStarttime)// 모의 시작시간 timezone offset으로 변환
    
    /* ------------ 차트의 시간 관련 세팅 종료 ------------ */


    // 차트 그리기용 시간대별 평균 강우량 데이터 저장
    const case_data = getRFMinChartOpt(main.rfData)
    let rf_min_chart_base = getRFMinChartBase()
    rf_min_chart_base.series = [case_data]
    rf_min_chart_base.plotOptions.column.pointStart = starttime_chart

    /* ------------ 하류 예측 지점별로 방류시나리오별 수위 모의값을 재매핑 시작 ------------ */
    const resultList = [];
   
    for (let i = 0; i < modelResult[0].wl.length; i++) {
        // 각각의 wl 배열을 모델 결과에서 추출하여 리스트에 추가
        const wlList = modelResult.map((result) => result.wl[i]);

        resultList.push(wlList);            
    }

    /* ------------ 하류 예측 지점별로 방류시나리오별 수위 모의값을 재매핑 종료 ------------ */
        
    /* ------------ 하류 예측 지점별로 수위 모의 결과 차트 옵션 생성 시작 ------------ */

    let main_opt_list = []// 하류 시뮬레이션 결과 옵션 리스트
    let main_wl_area = [] // 모의지역의 방류 케이스별 최고 수위

    for (let i = 0; i < resultList.length; i++){// 수위 모의 지역 만큼 옵션을 만든다.
        const area_Simul = resultList[i] //지역별 수위 모의 결과
        let seriesData = [] // 옵션별 차트 시리즈 데이터를 담을 배열
        // 차트 옵션 - 데이터와 라인 색 외에는 통일해야하기 때문에 옵션 베이스를 지정
        let opt_main_chart_base = getMainChartBaseOpt()//하류 수위 차트 옵션 베이스
        //let simWaterLevel = 0            
        let discharge_by_cases_by_area = []//지역[n] 의 케이스별 최대 수위

        for (let j = 0; j<area_Simul.length; j++){   //방류 시나리오만큼 반복
            const area_240 = area_Simul[j]//결과값은 720개이므로 240개만 보여주기 위해 앞부분은 자른다
            
            /* ------------ 지역별 수위 모의 결과의 방류 패턴별 Summary 생성 시작 ------------ */
            //const sim_start_idx = area_240.length - this.rfData[0].fore_length -1//모의 기준 시간의 idx

            // if(simWaterLevel < area_240[sim_start_idx]){                
            //     simWaterLevel = area_240[sim_start_idx]//
            // }

            const maxWl = Math.max.apply(null, area_240)//최대수위
            const maxIdx = area_240.indexOf(maxWl)//최대수위를 찍은 시점 idx
            const maxWlTime = modelResult[0].time[maxIdx]//최대수위를 찍은 시간

            const discharge_by_case = {
                area_name : mainAreaList[i],//하류 모의 지점명
                max_wl : maxWl,
                time_idx: maxIdx,
                time : maxWlTime,
                case_no : j+1 // 케이스 번호
            }
            discharge_by_cases_by_area.push(discharge_by_case)
            /* ------------ 지역별 수위 모의 결과의 방류 패턴별 Summary 생성 종료 ------------ */

            //지역별 수위 차트 시리즈 데이터 세팅
            const case_data = getWLChartSeries('main', area_240, i, j)
            seriesData.push(case_data);              
        } 

        main_wl_area.push(discharge_by_cases_by_area)//지역의 방류 케이스별 최대방류량

        opt_main_chart_base.xAxis.plotLines[0].value = simStarttime //수위 차트 시뮬레이션 시작 시간
        opt_main_chart_base.plotOptions.spline.pointStart = starttime_chart //수위 차트 x축 시작시간
        opt_main_chart_base.series=seriesData //차트 데이터(한 차트에 라인이 방류시나리오 갯수 만큼 있음)
        main_opt_list.push(opt_main_chart_base)//최종적으로 차트를 그릴때 사용할 리스트에 push
    }
    /* ------------ 하류 예측 지점별로 수위 모의 결과 차트 옵션 생성 종료 ------------ */

    /* ------------ 방류 시나리오 차트 옵션 생성 시작 ------------ */
    let discharge_chart_opt = getDischargeChartOptBase()
    discharge_chart_opt.plotOptions.spline.pointStart = starttime_chart
    for (let i = 0; i<modelResult.length; i++){
        //방류 차트 옵션 - 마찬가지로 데이터와 라인 색 외에는 통일해야하기 때문에 옵션 베이스를 지정
        const discharge_item = modelResult[i].discharge
        const title = main.dischargeData[i].title

        //방류 시나리오 차트 시리즈 데이터 세팅
        const discharge_series_data = getDischargeSeries(discharge_item, i, title)
        discharge_chart_opt.series.push(discharge_series_data)
    }
    //방류 시나리오 차트 x축 시작시간 세팅
    discharge_chart_opt.xAxis.plotLines[0].value = simStarttime
    /* ------------ 방류 시나리오 차트 옵션 생성 종료 ------------ */
    
    const simResult = {
        modelResult : modelResult, // 모델 예측 결과
        rf_min_chart_opt : rf_min_chart_base, // 평균강우량 차트 옵션
        wl_chart_opt_list : main_opt_list, // 수위 모의결과 차트 옵션
        main_wl_area : main_wl_area, // 하류지점별 최고 모의수위 
        discharge_chart_opt : discharge_chart_opt //방류 시나리오 차트 옵션
    }

    return getCodeSuccess(simResult)
}