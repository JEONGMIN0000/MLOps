const MapSimulator = {
  namespaced: true,
  state: {
    isLoading: false, //데이터 조회 로딩 핸들링용 boolean
    isSimulateOn: false, //시뮬레이션 프로그레스바 핸들링용 boolean
    isGraphPopupOn: false, //지역별 강우 / 기상 데이터 그래프 팝업 핸들링용 boolean
    isDTPopupOn : false, //DT시각화팝업 핸들리용 boolean
    isDischargePopupOn : false, // 방류 시나리오 설정 팝업 핸들링용 boolean

    tabGraphData : [],// 댐 지역별 강우 / 기상 데이터 그래프 옵션 리스트
    tabMainGraphData : [],// 하류 지역별 강우 / 기상 데이터 그래프 옵션 리스트
    selectedArea : 0,// 지역별 강우 / 기상 데이터 select v-model
    damSimTime : 0, //댐 모의시간
    mainSimTime : 0, //하류 모의시간
    damRfMinData : [],//댐 모의 평균강우량그래프()
    colorCode : [
      "#3C84FF",
      "#D944F0",
      "#44F0B7",
      "#DC9A73",
      "#843158",
      "#ffff00"

    ],
    wlAreaLim : [
      3.5, //보통
      6, //주의
      7, //경계
      8.2//심각
    ],
    tableColorCode : {//관측 / 기상 / 결측값 컬러 옵션
      normal : '',
      forecast : 'yellow',
      missingVal : 'red'
    },
    mainAreaList : [ // 수위 모의 결과 지역 리스트
      "제2섬진",
      "오수",
      "적성",
      "대강",
      "곡성",
      "금곡교",
      "요천대교",
      "고달교"
    ],
  //   mainAreaList : [ // 수위 모의 결과 지역 리스트
  //   "제2섬진",   
  //   "적성",
  //   "대강",
  //   "곡성",
  //   "금곡교",
  //   "고달교"
  // ],
    mainAreaWLList : [],
    rfCol: [{ idx_area: 0, name_area: "신평" }],
    weatherCol: [{ idx_area: 0, name_area: "" }],
    dischargeCol: [{ idx_area: 0, name_area: "" }],
    damSimulResult : [],
    mainRainChartList : [],
    mainSimulResult : [],
    mainSimulOptList : [],

    dam: { //댐 수집 데이터
      rfData: [{ name_area: "", list: [{ time: "", rf: "" }] }],
      weatherData: [{ name_area: "", list: [{ time: "", tmp: "", hmd: "" }] }],
      dischargeData: [
        { name_area: "", list: [{ time: "", rsqty: "", tdqty: "" }] },
      ],
    },
    main: {// 하류 수집 데이터
      rfData: [{ name_area: "", list: [{ time: "", rf: "" }] }],
      weatherData: [{ name_area: "", list: [{ time: "", tmp: "", hmd: "" }] }],
      dischargeData: [
        { name_area: "", list: [{ time: "", rsqty: "", tdqty: "" }] },
      ],
    },
    damDataTemp : {},
    mainDataTemp : {},

    damInflowChartOpt:{},
    damChartOpt: {},
    damRFMinChartOpt: {},
    mainRFMinChartOpt: {},
    damDischargeOptList: [],
    mainDischargeOptList: [],
    damDischargeOpt: {},
    rfGraphChartOpt:  {
      chart: {
        type: "column",
        height:150,     
      },
      legend:{
        enabled: false
      },
      title: {
        text: "",
      },
      xAxis: {
        type: 'datetime',
        opposite: true, // Align the x-axis labels to the top
        tickPosition: 'inside', // Place the tick marks inside the plot area
      },
      yAxis: {
        title: {
            text: '시간대별 강우량'
        },
        reversed:true,
        alternateGridColor: null,   
      },
      plotOptions: {
        column: {
            marker: {
                enabled: false
            },
            pointInterval: 3600000, // one hour
            pointStart: Date.UTC(2022, 5, 13, 0, 0, 0)
        }
      },
      tooltip: {
        valueSuffix: ' EL.m'
      },
      navigation: {
          menuItemStyle: {
              fontSize: '5px'
          }
      },
      series: [
      ],
    },
    weatherAreaChartOpt: {
      chart: {
        height:250,
      },
      title: {
        text: "",
      },
      xAxis: {
        type: 'datetime',
        labels: {
            overflow: 'justify'
        }
      },
      yAxis:[{
        labels: {
            format: '{value}°C',
            style: {
                color: '#00BFFF'
            }
        },
        title: {
            text: '기온',
            style: {
                color: '#00BFFF'
            }
        },
        max:45
      },
      {
        labels: {
            format: '{value}%',
            style: {
                color: '#FFBF00'
            }
        },
        title: {
            text: '상대습도',
            style: {
                color: '#FFBF00'
            }
        },
        max:120,
        opposite: true // 오른쪽에 표시
      }
      ],
      plotOptions: {
        line: {
          pointInterval: 3600000, // one hour
          pointStart: Date.UTC(2022, 5, 13, 0, 0, 0)
        },
        column: {
            pointInterval: 3600000, // one hour
            pointStart: Date.UTC(2022, 5, 13, 0, 0, 0)
        }
      },
      navigation: {
          menuItemStyle: {
              fontSize: '5px'
          }
      },
      series: [
      ],
    },
  },
  getters: {
  },
  mutations: {
    /* 로딩스피너(데이터 수집) */
    handleLoadingSpinner(state, value) {
      state.isLoading = value;
    },
    /* 지역별 그래프 보기 팝업 */
    handleAreaGraphPopup(state, value) {
      state.isGraphPopupOn = value;
    },
    /* 로딩 프로그레스(시뮬레이션수행) */
    handleSimulateProgress(state, value) {
      state.isSimulateOn = value;
    },    
    /* DT 시각화 팝업 핸들링 */
    handleDTVisualizePopup(state, value) {
      state.isDTPopupOn = value;
    },    
    /* 방류시나리오 팝업 핸들링 */
    handleDischargePopup(state, value) {
      state.isDischargePopupOn = value;
    },

    /* 댐 시뮬레이션 수집 데이터 핸들링 */
    handleDamRFData(state, value) {
      state.dam.rfData = value;
    },
    handleDamWeatherData(state, value) {
      state.dam.weatherData = value;
    },
    handleDamDischargeData(state, value) {
      state.dam.dischargeData = value;
    },

    /* 하류 시뮬레이션 수집 데이터 핸들링 */
    handleMainRFData(state, value) {
      state.main.rfData = value;
    },
    handleMainWeatherData(state, value) {
      state.main.weatherData = value;
    },
    handleMainDischargeData(state, value) {
      state.main.dischargeData = value;
    },

    
    /* 그래프 시작시간 세팅 */
    setChartStartDatetime(state, value) {
      state.damChartOpt.plotOptions.spline.pointStart = value
    },
    /* 댐수위 그래프 모의기준일시 세팅 */
    setDamChartStartLine(state, value) {
      state.damChartOpt.xAxis.plotLines[0].value = value
    },
        
    /* 댐 차트 옵션의 데이터 세팅 */
    setChartSerieData(state, value) {
      //state.damChartOpt.series = value
      state.damChartOpt = value
    }, 
    setDamSimulResult(state, value) {
      state.damSimulResult = value
    }, 
    /* 하류 시뮬레이션 최종 결과(수위, 시간, 방류량) */
    setMainSimulResult(state, value) {
      state.mainSimulResult = value
    }, 
    /* 댐 방류 시나리오별 옵션 리스트 */
    setDamDischargeOptList(state, value) {
      state.damDischargeOptList = value
    },
    
    /* 댐 유입량 차트 옵션 세팅 */
    setDamInflowChartOpt(state, value) {
      state.damInflowChartOpt = value
    },

     /* 하류 방류 시나리오별 옵션 리스트 */
    setMainDischargeOptList(state, value) {
      state.mainDischargeOptList = value      
    },
     /* 댐 강우량 평균 차트 옵션값 세팅 */
     setDamRFMinChartOpt(state, value) {
      //state.damRFMinChartOpt.series = value      
      state.damRFMinChartOpt = value      
    },
    /* 댐 강우량 평균 차트 옵션값 세팅 */
    setDamRFMinChartOptBaseTime(state, value) {
      state.damRFMinChartOpt.plotOptions.column.pointStart = value
    },

    /* 댐하류 강우량 평균 차트 옵션값 세팅 */
    setMainRFMinChartOpt(state, value) {
      //state.mainRFMinChartOpt.series = value      
      state.mainRFMinChartOpt = value      
    },
    /* 댐 하류평균 차트 옵션값 세팅 */
    setMainRFMinChartOptBaseTime(state, value) {
      state.mainRFMinChartOpt.plotOptions.column.pointStart = value
    },

    /* 관측소별 강우량 차트 옵션값 세팅 */
    setRfGraphChartOpt(state, value) {
      state.rfGraphChartOpt.series = value      
    },

     /* 관측소별 강우량 차트 옵션값 세팅 */
     setRFChartOptBaseTime(state, value) {
      state.rfGraphChartOpt.plotOptions.column.pointStart = value
    },
    
  
    /* 댐 관측소별 강우량 옵션값 리스트 세팅 */
    setTabGraphData(state, value) {
      state.tabGraphData = value
    },
    /* 하류 관측소별 강우량 옵션값 리스트 세팅 */
    setTabMainGraphData(state, value) {
      state.tabMainGraphData = value
    },

     /* 하류 수위 차트별 옵션 리스트 */
    setMainSimulOptList(state, value) {
      state.mainSimulOptList = value      
    },

    /* 관측소별 온습도 옵션값 리스트 세팅 */
    setWeatherAreaChartOpt(state, value) {
      state.weatherAreaChartOpt.series = value
    },

    /* 관측소별 온습도 차트별 옵션값 세팅 */
    setWeatherAreaChartBaseTime(state, value) {
      state.weatherAreaChartOpt.plotOptions.column.pointStart = value
      state.weatherAreaChartOpt.plotOptions.line.pointStart = value
    },    

    /* 관측소별 강우량 차트 옵션 세팅 */
    setRFAreaChartOptBase(state, value) {
      state.rfGraphChartOpt = value
    },
    
    /* 관측소별 온습도 차트 옵션 세팅 */
    setWeatherAreaChartOptBase(state, value) {
      state.weatherAreaChartOpt = value
    },   

    /* 관측소 그래프 셀렉트 초기화 세팅 */
    initAreaSelectOption(state) {
      state.selectedArea = 0      
    },
    /* 지역별 그래프 보기 - 지역 세팅 */
    setSelectedArea(state, data){
      state.selectedArea = data
    },
    // 하류 수위 (케이스별로 가장 높은값?)
    setMainAreaWL(state, data) {
      state.mainAreaWLList= data
    },

    //댐 모의시간 세팅
    setDamSimTime(state, data) {
      state.damSimTime= data
    },
    //하류 모의시간 세팅
    setMainSimTime(state, data) {
      state.mainSimTime= data
    },

    //결측값 처리 NaN or -99 => 0처리
    handleMissingVal(state, params){
      // rfData: [{ name_area: "", list: [{ time: "", rf: "" }] }],
      // weatherData: [{ name_area: "", list: [{ time: "", tmp: "", hmd: "" }] }],
      
      const isMissingValChk = params[0]
      const simType = params[1]
      if(isMissingValChk){
        if(simType == "dam"){
          state.damDataTemp = JSON.parse(JSON.stringify(state.dam))
          fillMissingVal(state.dam.rfData, 'rf')
          fillMissingVal(state.dam.weatherData, 'weather')
        }else if (simType == "main"){
          state.mainDataTemp = JSON.parse(JSON.stringify(state.main))
          fillMissingVal(state.main.rfData, 'rf')
          fillMissingVal(state.main.weatherData, 'weather')
        }
      }else{
        if(simType == "dam"){
          if(state.damDataTemp.rfData.length > 0){
            const datatemp = JSON.parse(JSON.stringify(state.damDataTemp))
            state.dam.rfData = datatemp.rfData
            state.dam.weatherData = datatemp.weatherData
          }
            
        }else if (simType == "main"){
          if(state.mainDataTemp.rfData.length > 0){
            const datatemp = JSON.parse(JSON.stringify(state.mainDataTemp))
            state.main.rfData = datatemp.rfData
            state.main.weatherData = datatemp.weatherData
          }
        }
      }
      
      
    },
    initMissingValTemp(state, simType){
      if(simType == "dam") {
        state.damDataTemp = {}  
      }else if(simType == "main"){
        state.mainDataTemp = {}
      }
    },
    updateDamSimTime(state, value) {
      state.damSimTime = value;
    },
    updateMainSimTime(state, value) {
      state.mainSimTime = value;
    }


  },
  actions: {
    handleDamRFData: ({ commit }, value) => commit("handleDamRFData", value),
    handleDamWeatherData: ({ commit }, value) => commit("handleDamWeatherData", value),
    handleDamDischargeData: ({ commit }, value) => commit("handleDamDischargeData", value),

    handleMainRFData: ({ commit }, value) => commit("handleMainRFData", value),
    handleMainWeatherData: ({ commit }, value) => commit("handleMainWeatherData", value),
    handleMainDischargeData: ({ commit }, value) => commit("handleMainDischargeData", value),

    setChartStartDatetime: ({ commit }, value) => commit("setChartStartDatetime", value),
    setChartSerieData: ({ commit }, value) => commit("setChartSerieData", value),
 
  },
};

function fillMissingVal(data, type) {
  data.forEach((area) => {
    // Check if 'list' exists in the item
    if (area.list) {
      // Iterate through each item in the 'list' array
      data.forEach((area) => {
       // if(area.missing_val > 0){
          area.list.forEach((item) => {
            // Convert 'rf' value to a float number. If it's not a number, it will be NaN
            if(type == "rf"){
              let rf = parseFloat(item.rf);
              // Check if 'rf' is NaN or less than 0
              if (isNaN(rf) || rf < 0) {
                // Set 'rf' to 0
                item.rf = 0;
              }
            }else if(type=="weather"){
              let tmp = parseFloat(item.tmp);
              let hmd = parseFloat(item.hmd);
              if (isNaN(tmp) || tmp < 0) {
                // Set 'rf' to 0
                item.tmp = 0;
              }
              if (isNaN(hmd) || hmd < 0) {
                // Set 'rf' to 0
                item.hmd = 0;
              }
            }            
          });          
          area.missing_val = 0
          area.kind = "missed"
       // }
      })      
    }
  });  
} 
export default MapSimulator;
