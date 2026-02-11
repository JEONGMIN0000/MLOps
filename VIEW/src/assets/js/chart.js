/* 20231005 김선우 */

const colorCode = [ //차트 그리는데 쓰이는 컬러 코드
  "#3C84FF",
  "#D944F0",
  "#44F0B7",
  "#DC9A73",
  "#843158",
  "#ffff00"
]
const mainAreaList = [ // 수위 모의 결과 지역 리스트
  "제2섬진",
  "오수",
  "적성",
  "대강",
  "곡성",
  "금곡교",
  "요천대교",
  "고달교"
]

const chartMarginLeft = 90

export function getColorCode(idx){// 차트 라인 컬러 코드 리턴
  return colorCode[idx]
}



export function getTimezoneOffset (dateutc) { // dateutc를 timezone offset으로 변환해서 리턴
  //변환하는 이유 : 차트의 x축 타입이 date.utc 이기 때문
  const [datePart, timePart] = dateutc.split(' '); // 공백을 기준으로 분리

  const [year, month, day] = datePart.split('-'); // 날짜를 '-'로 분리
  const [hour, minute] = timePart.split(':'); // 시간을 ':'로 분리
  const starttime_chart = Date.UTC(parseInt(year), parseInt(month)-1, parseInt(day), parseInt(hour), parseInt(minute), 0)
  return starttime_chart
}

// export function getDischargeSeries(discharge_item, idx){
export function getDischargeSeries(discharge_item, idx, title){//방류 패턴 차트 옵션 series 반환
    let discharge_series = {
        data : discharge_item, 
        color:colorCode[idx],  // 시나리오별 그래프의 라인 선을 통일하기 위함.
        //name: "[Case "+ (idx+1) +"] WaterLevel",
        name: "["+ title +"] WaterLevel",
        zIndex : 9
      }
    if(idx == 0) {
      discharge_series.zIndex = 10
    }
    return discharge_series
}

export function getInflowSeries(inflow){//댐유입량 차트 시리즈 반환
  const inflow_series = {
      data : inflow, 
      color:"#FF8000",  // 시나리오별 그래프의 라인 선을 통일하기 위함.
      name: "유입량(1000cm/s)",
    }
  return inflow_series
}

export function getRFAreaChartOpt (rf_data) {  // 지역별 시간대 강우량 차트 시리즈 구하기
  const rf_area_chartseries = {
      name: "["+rf_data.name_area+"] 시간대별 강우량",
      data: rf_data.list.map(item => parseFloat(item.rf)),
      color: "skyblue"
    }
  return rf_area_chartseries
}

export function getWeatherAreaChartOpt (weather_data) { 
  // 지역별 기상정보 차트의 시리즈 구하기
  const tmp_area_data = {
      name: "["+weather_data.name_area+"] 시간대별 온도",
      type: "column",
      data: weather_data.list.map(item => parseFloat(item.tmp)),
      color: "#00BFFF",
      tooltip: {
          valueSuffix: '°C'
      },
      yAxis:0,
      zIndex:3,
    }
  const hmd_area_data = {
      name: "["+weather_data.name_area+"] 시간대별 습도",
      type: "line",
      data: weather_data.list.map(item => parseFloat(item.hmd)),
      color: "#FFBF00",
      tooltip: {
          valueSuffix: '%'
      },
      yAxis:1,
      zIndex:4,
  }
  return [tmp_area_data, hmd_area_data]
}

export function getRFMinChartOpt(rf) { //시간대별 평균 강우량 차트 시리즈 구하기
  const rf_min_240 = calculateSum(rf)//강우량 평균

  const case_data = {
                      name: "시간대별 평균강우량",
                      data: rf_min_240,
                      color: "skyblue"
                  }
  return case_data
}

export function getWLChartSeries(simType, modelResult, idx1, idx2){ //댐 / 하류 수위에 따른 수위 시리즈 구하기
  let series_name = ""
  let series_data = []
  let color_code = ""
  let zindex = 9
  if (simType == "dam") {
    series_name = "[Case "+ (idx1+1) +"] Dam Wl(m)"
    series_data = modelResult[idx1].wl    
    color_code = colorCode[idx1]
    if(idx1 == 0) 
      zindex = 10
  }else{
    series_name = "[Case "+ (idx2+1) +"] "+ mainAreaList[idx1] +" 수위(m)",
    series_data =  modelResult
    color_code = colorCode[idx2]
    if(idx2 == 0) 
      zindex = 10
  }
  const wl_series_data = {
    name: series_name,
    data: series_data,
    color: color_code,
    zIndex: zindex
  }

  return wl_series_data
}

export function getDischargeChartOptBase(){//방류 패턴 베이스 
    const opt_discharge_base = {
        chart: {
          type: "spline",
          scrollablePlotArea: {
            //minWidth: 600,
            scrollPositionX: 1
          },
          marginLeft:chartMarginLeft,
          height:150,
        },
        title: {
          text: "",
        },
        xAxis: {
          type: 'datetime',
          labels: {
              overflow: 'justify'
          },
          plotLines: [{//기준점 사용 옵션.
            color: 'red',
            width: 2,
            value: Date.UTC(2021, 0, 1),
            dashStyle: 'shortdash',//라인 스타일 지정 옵션
            zIndex: 5,
            // label: {
            //   text: '모의기준시',
            // }
          }]
        },
        yAxis: {
          title: {
              text: '방류량 (m^3/s)'
              //text: '방류량'
          },
          minorGridLineWidth: 0,
          gridLineWidth: 0,
          alternateGridColor: null,
        },
        plotOptions: {
          spline: {
            lineWidth: 2,
            states: {
                hover: {
                    lineWidth: 5
                }
            },
            marker: {
                enabled: false
            },
            pointInterval: 3600000, // one hour
            pointStart: 0
          }
        },
        tooltip: {
          valueSuffix: ' m^3/s'
        },
        navigation: {
            menuItemStyle: {
                fontSize: '5px'
            }
        },
        series: [
        ],
    }
    return opt_discharge_base
}

export function getMainChartBaseOpt(){ // 하류 수위 차트 옵션 베이스
  const opt_main_chart_base= {
    legend:{
      enabled:false
    },
    chart: {
      type: "spline",
      scrollablePlotArea: {
        //minWidth: 600,
        scrollPositionX: 1
      },
      marginLeft:chartMarginLeft,
      height:250,
    },
    title: {
      text: "",
    },
    xAxis: {
      type: 'datetime',
      labels: {
        enabled:false
      },
      tickEnabled: false,
      tickWidth:0,
      plotLines: [{//기준점 사용 옵션.
        color: 'red',
        width: 2,
        value: Date.UTC(2021, 0, 1),
        dashStyle: 'shortdash',//라인 스타일 지정 옵션
        zIndex: 5,
        // label: {
        //   text: '모의기준시',
        // }
      }]
    },
    yAxis: {
      title: {
          text: '수위 (m)'
          //text: '수위'
      },
      min:1,
      max:12,
      minorGridLineWidth: 0,
      gridLineWidth: 0,
      alternateGridColor: null,
      plotLines: [//기준점 사용 옵션.
      {//기준점 사용 옵션.
        color: '#6B5BD8',
        width: 2,
        value: 3.5,
        dashStyle: 'shortdash',//라인 스타일 지정 옵션
        zIndex: 5,
        label: {
          text: '보통',
          align: 'right',
          x: -10,
          y: -6,
          style: {
            color:'#6B5BD8',
          }
        }
      },
      {
        color: '#FCC419',
        width: 2,
        value: 6,
        dashStyle: 'shortdot',
        zIndex: 5,
        label: {
          text:'주의',
          align: 'right',
          x: -10,
          y: -6,
          style: {
            color:'#FCC419',
          },
        //useHTML: true,
        }
      },
      {
        color: '#F76707',
        width: 2,
        value: 7,
        dashStyle: 'shortdash',//라인 스타일 지정 옵션
        zIndex: 5,
        label: {
          text: '경계',
          align: 'right',
          x: -10,
          y: -6,
          style: {
            color:'#F76707',
          }
        }
      },
      {
        color: '#E03131',
        width: 2,
        value: 8.2,
        dashStyle: 'shortdot',
        zIndex: 5,
        label: {
          text:'위험',
          align: 'right',
          x: -10,
          y: -6,
          style: {
            color:'#E03131',
          },
        //useHTML: true,
        }
      }],
    },
    plotOptions: {
      spline: {
        lineWidth: 2,
        states: {
            hover: {
                lineWidth: 5
            }
        },
        marker: {
            enabled: false
        },
        pointInterval: 3600000, // one hour
        pointStart: Date.UTC(2022, 5, 13, 0, 0, 0)
      }
    },
    tooltip: {
      valueSuffix: ' m'
    },
    navigation: {
        menuItemStyle: {
            fontSize: '5px'
        }
    },
    series: [
    ],
  }
  return opt_main_chart_base
}

export function getRFMinChartBase(){ // 평균강우량 차트 옵션 베이스
  const damRFMinChartOpt=  {
    chart: {
      type: "column",
      scrollablePlotArea: {
        minWidth: 600,
        scrollPositionX: 1
      },   
      height:100,    
      marginLeft:chartMarginLeft,   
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
          text: '시간대별 평균강우량',
          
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
      valueSuffix: ' mm'
    },
    navigation: {
        menuItemStyle: {
            fontSize: '5px'
        }
    },
    series: [
    ],
  }
  return damRFMinChartOpt
}

export function getRFChartBase(title){ // 강우량 차트 옵션 베이스
  const damRFMinChartOpt=  {
    chart: {
      type: "column",
      scrollablePlotArea: {
        minWidth: 600,
        scrollPositionX: 1
      },   
      height:100,    
      marginLeft:chartMarginLeft,   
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
          text: title,
          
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
      valueSuffix: ' mm'
    },
    navigation: {
        menuItemStyle: {
            fontSize: '5px'
        }
    },
    series: [
    ],
  }
  return damRFMinChartOpt
}
export function damWLChartBase(){//댐 수위 차트 옵션 베이스
  const damChartOpt = {
    legend:{
      enabled:false
    },
    chart: {
      type: "spline",
      scrollablePlotArea: {
        //minWidth: 600,
        scrollPositionX: 1
      },
      marginLeft:chartMarginLeft,
      height:180,
    },
    title: {
      text: "",
    },
    xAxis: {
      type: 'datetime',
      labels: {
        enabled:false
      },
      tickEnabled: false,
      tickWidth:0,
      plotLines: [{//기준점 사용 옵션.
        color: 'red',
        width: 2,
        value: Date.UTC(2021, 0, 1),
        dashStyle: 'shortdash',//라인 스타일 지정 옵션
        zIndex: 5,
        // label: {
        //   text: '모의기준시',
        // }
      }]
    },
    yAxis: {
      title: {
          text: '수위 (EL.m)'
      },
      max:200,
      minorGridLineWidth: 0,
      gridLineWidth: 0,
      alternateGridColor: null,
      plotLines: [{//기준점 사용 옵션.
        color: 'red',
        width: 2,
        value: 197.7,
        dashStyle: 'shortdash',//라인 스타일 지정 옵션
        zIndex: 5,
        label: {
          text: '계획홍수위(197.7m)',
          align: 'right',
          x: -10,
          y: -6,
          style: {
            color:'red',
          }
        }
      },
      {
        color: 'orange',
        width: 2,
        value: 194,
        dashStyle: 'shortdot',
        zIndex: 5,
        label: {
          text:'홍수기제한수위(194m)',
          align: 'right',
          x: -10,
          y: -6,
          style: {
            color:'orange',
          },
        //useHTML: true,
        }
      }],
    },
    plotOptions: {
      spline: {
        lineWidth: 2,
        states: {
            hover: {
                lineWidth: 5
            }
        },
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
  }
  return damChartOpt
}

export function damInflowChartBase(){//댐 유입량 차트 옵션 베이스
  const damChartOpt = {
    legend:{
      enabled:false
    },
    chart: {
      type: "spline",
      scrollablePlotArea: {
        //minWidth: 600,
        scrollPositionX: 1
      },
      marginLeft:chartMarginLeft,
      height:80,
    },
    title: {
      text: "",
    },
    xAxis: {
      type: 'datetime',
      labels: {
        enabled:false
      },
      tickEnabled: false,
      tickWidth:0,
      plotLines: [{//기준점 사용 옵션.
        color: 'red',
        width: 2,
        value: Date.UTC(2021, 0, 1),
        dashStyle: 'shortdash',//라인 스타일 지정 옵션
        zIndex: 5,
        // label: {
        //   text: '모의기준시',
        // }
      }]
    },
    yAxis: {
      title: {
          text: '유입량 (cm/s)'
      },
      minorGridLineWidth: 0,
      gridLineWidth: 0,
      alternateGridColor: null,      
    },
    plotOptions: {
      spline: {
        lineWidth: 2,
        states: {
            hover: {
                lineWidth: 5
            }
        },
        marker: {
            enabled: false
        },
        pointInterval: 3600000, // one hour
        pointStart: Date.UTC(2022, 5, 13, 0, 0, 0)
      }
    },
    tooltip: {
      valueSuffix: ' cm/s'
    },
    navigation: {
        menuItemStyle: {
            fontSize: '5px'
        }
    },
    series: [
    ],
  }
  return damChartOpt
}

export function obsRFChartBase(){ // 관측소별 강우량 차트 옵션 베이스
  const rfGraphChartOpt = {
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
  }
  return rfGraphChartOpt
}
export function obsWeatherChartBase(){
  const weatherAreaChartOpt= {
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
  }
  return weatherAreaChartOpt
}

function calculateSum(lista) { 
  // 강우관측소별 강우량의 평균을 구하는 코드
  const numRows = lista[0].list.length; // Assuming all sublists have the same length
  let result = []
  for (let i = 0; i < numRows; i++) {
      let sum = 0;
      for (let j = 0; j < lista.length; j++) {    
          sum += parseFloat(lista[j].list[i].rf);
      }
      result.push(sum / lista.length);
  }
  return result.slice(719)
}