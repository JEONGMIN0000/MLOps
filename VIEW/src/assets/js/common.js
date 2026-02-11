/* eslint-disable no-unused-vars */
/* 20231005 김선우 */



export const dischargePatternEnum = Object.freeze({
  CASE_STUDY: "CaseStudy", 
  CURRENT : "현행방류",
  MAX_DISCHARGE : "최대발전방류",
  NO_DAMAGE : "무피해방류",
  AUTO_ROM : "Auto ROM",
  TECH_ROM : "Technical ROM",
  DESIGN_ROM : "설계운영 ROM"
})

export function toggleFolder(folder) {
  if (folder.isFolder) {
    folder.isOpen = !folder.isOpen;
  }
}

export function findFilePath(file, path = []) {
  // 현재 파일의 이름을 경로에 추가
  path.unshift(file.name);

  // 부모 폴더가 있다면 재귀적으로 호출
  if (file.parent) {
      findFilePath(file.parent, path);
  }

  return path.join('/');
}
// 24.02.29 이상원 파일의 수정된 날짜 추가
export function buildFolderStructure(files){
  const folderStructure = [];
    files.forEach(file => {
        // const pathParts = file.webkitRelativePath.split('/');
        addToFolderStructure(folderStructure, file);
    });
    return folderStructure;
}

// export function buildFolderStructure(files){
//   const folderStructure = [];
//     files.forEach(file => {
//         const pathParts = file.webkitRelativePath.split('/');
//         addToFolderStructure(folderStructure, pathParts);
//     });
//     console.log("folderStructure: ", folderStructure)
//     return folderStructure;
// }

// 24.02.14 이상원 codeEdit용 추가
export function buildEditFolderStructure(files){
  const folderStructure = [];
    files.forEach(file => {
        const pathParts = file.webkitRelativePath.split('\\');
        addToFolderStructure(folderStructure, pathParts);
    });
    console.log("folderStructure: ", folderStructure)
    return folderStructure;
}

// 24.02.29 이상원 파일의 수정된 날짜 추가
function addToFolderStructure(folderStructure, file) {
  let currentFolder = folderStructure;
  let parentFolder = null
  const pathParts = file.webkitRelativePath.split('/');
  const lastModified = file.lastModified
  const lastModifiedDate = new Date(lastModified);

  const year = lastModifiedDate.getFullYear();
  const month = String(lastModifiedDate.getMonth() + 1).padStart(2, '0');
  const day = String(lastModifiedDate.getDate()).padStart(2, '0');
  const hours = String(lastModifiedDate.getHours()).padStart(2, '0');
  const minutes = String(lastModifiedDate.getMinutes()).padStart(2, '0');

  const formattedDate = `${year}.${month}.${day} ${hours}:${minutes}`;
  
  pathParts.forEach((part, index) => {
      const existingFolder = currentFolder.find(folder => folder.name === part);
      const isFolder = index < pathParts.length - 1; // 마지막 부분일 때만 파일

      if (existingFolder) {
          currentFolder = existingFolder.files;
          parentFolder = existingFolder
      } else {
          //const newFolder = { name: part, isFolder, files: [], parent: currentFolder };
          const newFolder = { 
            name: part, 
            isFolder,
            files: [], 
            parent: parentFolder ? parentFolder : null,
            lastModified : formattedDate
          }; // parent 설정
          currentFolder.push(newFolder);
          currentFolder = newFolder.files;

          parentFolder = newFolder
      }
  });
}

// function addToFolderStructure(folderStructure, pathParts) {
//   let currentFolder = folderStructure;
//   let parentFolder = null
//   pathParts.forEach((part, index) => {
//       const existingFolder = currentFolder.find(folder => folder.name === part);
//       const isFolder = index < pathParts.length - 1; // 마지막 부분일 때만 파일

//       if (existingFolder) {
//           currentFolder = existingFolder.files;
//           parentFolder = existingFolder
//       } else {
//           //const newFolder = { name: part, isFolder, files: [], parent: currentFolder };
//           const newFolder = { 
//             name: part, 
//             isFolder,
//             files: [], 
//             parent: parentFolder ? parentFolder : null,
//           }; // parent 설정
//           currentFolder.push(newFolder);
//           currentFolder = newFolder.files;

//           parentFolder = newFolder
//       }
//   });
// }

export function sortFilesByFolder(folderStructure) {
  folderStructure.sort((a, b) => {
      if (a.isFolder && !b.isFolder) {
          return -1; // a가 폴더이고 b가 파일인 경우 a를 앞으로 배치
      } else if (!a.isFolder && b.isFolder) {
          return 1; // a가 파일이고 b가 폴더인 경우 b를 앞으로 배치
      } else {
          return a.name.localeCompare(b.name); // 이름 순으로 정렬
      }
  });

  folderStructure.forEach(folder => {
      if (folder.isFolder) {
          sortFilesByFolder(folder.files); // 재귀적으로 하위 폴더도 정렬
      }
  });
}

export function getNowDatetimeStr(){
  const now = new Date()

  return  now.getFullYear() + '' + 
          (now.getMonth() + 1) + '' + 
          now.getDate() + '' + "_" + 
          now.getHours() + '' + 
          now.getMinutes() + '' + 
          now.getSeconds() 
}

export function isNull(v) {
  return (v === undefined || v === null) ? true : false;
}

export function doMovePage(page_no){
    const page1_li = document.querySelector("div.step_box > ul > li.step_01");
    const page2_li = document.querySelector("div.step_box > ul > li.step_02");
    const page_bar = document.querySelector(
      "#container_warp > .midd > .step_box > .progress_bar .bar",
    );
    if (page_no == 0) {
      page1_li.classList.add("hit");
      page2_li.classList.remove("hit");
      page_bar.style.left = 0;
    } else {
      page1_li.classList.remove("hit");
      page2_li.classList.add("hit");
      page_bar.style.left = "50%";
    }
}

export function getAnalyzeList(simResultData, rf_data, damSimTime){ //방류패턴별 summary 계산
  let returnArr = []
  for (let i = 0; i< simResultData.length; i++){
    let selectedCase = {}
    let rf_sum_past = 0
    let rf_sum_forecast = 0
    let inflow_sum = 0
    let inflow_max = 0
    let inflow_now = 0
    let wl_now = 0
    let wl_max = 0
    let discharge_max =0
    let discharge_now = 0
    let discharge_sum =0        
    let start_time = ""
    let wl_max_time = ""
    let inflow_max_time = ""
    let discharge_max_time = ""

    
    const resultByCase = simResultData[i]
    const inflow_arr = resultByCase.inflow.flat().slice(480)
    
    //강우
    const rf_min_arr = rf_data.series[0].data
    const simTime = damSimTime
    let sum_rf_past = 0
    let sum_rf_forecast = 0
    rf_min_arr.forEach(function(number, idx) {
        
        if ( idx < rf_min_arr.length - simTime)
            if( isNaN(number) )
                sum_rf_past+= 0;                
            else
                sum_rf_past += number;
        else 
            if( isNaN(number) )
                sum_rf_forecast+= 0;                
            else
                sum_rf_forecast += number;
    });
    rf_sum_past = sum_rf_past
    rf_sum_forecast = sum_rf_forecast

    //start_time = resultByCase.time[resultByCase.time.length - damSimTime].substring(2)
    start_time = resultByCase.time[resultByCase.time.length - damSimTime]
    
    //유입량
    let sum_inflow_temp = 0
    //const inflow_arr = this.selectedCase.inflow
    inflow_arr.forEach(function(number) {
        sum_inflow_temp += number;
    });
    inflow_sum =sum_inflow_temp 
    inflow_max = Math.max(...inflow_arr)
    inflow_now = inflow_arr[inflow_arr.length - damSimTime ]
    let maxIndex = inflow_arr.indexOf(inflow_max);    
    inflow_max_time = resultByCase.time[maxIndex]

    //수위
    const wl_arr = resultByCase.wl
    wl_max = Math.max(...wl_arr)
    wl_now = wl_arr[wl_arr.length - damSimTime ]
    maxIndex = wl_arr.indexOf(wl_max);    
    wl_max_time = resultByCase.time[maxIndex]

    //방류
    let sum_discharge_temp = 0
    const discharge_arr = resultByCase.discharge
    discharge_arr.forEach(function(number) {
        if( isNaN(number) )
            sum_discharge_temp+= 0;                
        else
            sum_discharge_temp += number;
    });
    discharge_max = Math.max(...discharge_arr)
    discharge_now = discharge_arr[discharge_arr.length - damSimTime ]    
    maxIndex = discharge_arr.indexOf(discharge_max);    
    discharge_max_time = resultByCase.time[maxIndex]

    discharge_sum = sum_discharge_temp

    selectedCase =  {
      rf_sum_past : rf_sum_past,
      rf_sum_forecast : rf_sum_forecast, 
      inflow_sum : inflow_sum,
      inflow_max : inflow_max,
      inflow_now : inflow_now,
      wl_now : wl_now,
      wl_max : wl_max,
      discharge_max : discharge_max,
      discharge_now : discharge_now,
      discharge_sum : discharge_sum,        
      wl_max_time : wl_max_time,
      start_time : start_time,
      inflow_max_time : inflow_max_time,
      discharge_max_time : discharge_max_time
    }
    returnArr.push(selectedCase)
  }
  return returnArr
}

export function mapRFData (rf) { //강우데이터 매핑
    rf.forEach((area) => {
        area.list = area.list.map(({ time, rf, kind }) => ({
          time,
          rf,
          kind,
        }));
      });
}

export function mapWeatherData (weather) { //기상데이터 매핑
    weather.forEach((area) => {
        area.list = area.list.map(({ time, tmp, hmd, kind }) => ({
          time: time,
          tmp: tmp,
          hmd: hmd,
          kind: kind,
        }));
      });
}

export function mapDischargheData (discharge) { //방류데이터 매핑
    discharge.forEach((area, idx) => {
        area.list = area.list.map(({ time, rsqty, tdqty }) => ({
          time: time,
          rsqty: rsqty ,
          tdqty: setTDQTY(tdqty, idx)
        }));
      });
}


function setTDQTY(tdqty, idx) {//방류량 설정
    if ( parseInt(tdqty) < 0 || isNaN(parseInt(tdqty)) ){
        return 0
    }else {        
        //return idx != 0 ? parseFloat(tdqty)+(100*idx): parseFloat(tdqty)        
        return parseFloat(tdqty)
    }
}


export function setTdqtyPattern(idx, discharge) {
  const pattern = [
    [[180, 200], [42,1200]],
    [[24,700],[48,1100],[168,500]],
    [[24,700],[24,1200],[24,1000],[168,500]]
  ]

  const steps = pattern[idx] //[ 180, 200 ] , [ 42 , 1200 ] 
  const totalLength = discharge.length - 1 // 방류량의 마지막 인덱스
  
  
  for (let j = 0; j < steps.length; j++) { 
    let cnt = 1
    const range = steps[j][0];
    const value = steps[j][1];
    for (let i = totalLength; i >= (totalLength - 240); i--){ 
      if (cnt <= range){
        discharge[i].tdqty = value        
        cnt+=1;
      }else{
        break;
      }
    }
  }
  
}
