// import axios from 'axios'
import moment from 'moment'

const MapDataset = {
    namespaced: true,
    state: {
        file_list : [],
        folder_list : [],
        foldername : '',
        dataset_list : [],
        selected_dataset : -1,

        csvList : [], // CSV 데이터 리스트
        csvData : [],
        pagedData : [], // 현재 페이지에서 보여주는 데이터
        currentPage : 1,
        totalPages : 1,
        _currentPage : null,
        _totalPages : null,
        CSVcurrentPage : 1,
        CSVtotalPages : 1,

        obs_list : [],
        obs_type : [],
        collected_data : [],
        output_opt_list : [],
        input_opt_list : [],
        
        input_opt_show : [-1],
        output_opt_show : [-1],
        start_dt : '',
        end_dt : '',
        // 24.01.25 이상원 배포부분 선택된 관측소 checkbox list
        data_setting_over: -1,
        checked_obs_list : [],
    },
    getters: {
        getChecked_obs_list(state){
            return state.checked_obs_list
        }
    },
    mutations: {     
        setFileList(state, value) {// 모델 설정 리스트에서 선택
            state.file_list = value
        },
        setFolderList(state, value) {// 모델 설정 리스트에서 선택
            state.folder_list = value
        },
        setFolderName(state, value) {// 모델 설정 리스트에서 선택
            state.foldername = value
        },
        setDatasetList(state, value) {// 모델 설정 리스트에서 선택
            state.dataset_list = value
        },
        setDataset(state, value) {// 모델 설정 리스트에서 선택
            state.selected_dataset = value
        },
        // 24.01.10 이상원 추가
        setCSVList(state, value){ // CSV 데이터 리스트 저장
            state.csvList = value
        },
        setPagedData(state, value){
            state.pagedData = value
        },
        setCurrentPage(state, value){
            state.currentPage = value
        },
        setDateCurrentPage(state){
            state._currentPage = moment('20110531').add(state.currentPage, 'days').format('MM-DD')
        },
        setDateTotalPages(state, value){
            state._totalPages = value
        },
        setCSVCurrentPage(state, value){
            state.CSVcurrentPage = value
        },
        setCSVtotalPages(state, value){
            state.CSVtotalPages = value
        },
        settotalPages(state, value){
            state.totalPages = value
        },
        setCSVData(state, value){
            state.csvData = value
        },
        setPrevPage(state){
            state.currentPage--
        },
        setNextPage(state){
            state.currentPage++
        },
        setCSVPrevPage(state){
            state.CSVcurrentPage--
        },
        setCSVNextPage(state){
            state.CSVcurrentPage++
        },
        setDataOver(state, value){
            state.data_setting_over = value
        },
        setObsList(state, value) {// 모델 설정 리스트에서 선택
            state.obs_list = value
        },
        setObsListClear(state){
            for(let i=0; i<state.obs_list.length; i++){
                for(let j=0; j<state.obs_list[i].list.length; j++){
                    if(state.obs_list[i].list[j].chk === true){
                        state.obs_list[i].list[j].chk = false
                    }
                }
            }
        },
        setObsType(state, value) {// 모델 설정 리스트에서 선택
            state.obs_type = value
        },
        setCollectedData(state, value) {// 모델 설정 리스트에서 선택
            state.collected_data = JSON.parse(JSON.stringify(value))
        },
        setIOOptList(state, value) {// 모델 설정 리스트에서 선택
            state.output_opt_list = JSON.parse(JSON.stringify(value))
            state.input_opt_list = JSON.parse(JSON.stringify(value))
        },
        delChkOptList(state, idx){
            state.output_opt_show = state.output_opt_show.filter(item => item.name_area != state.collected_data[idx].name_area)
            state.input_opt_show = state.input_opt_show.filter(item => item.name_area != state.collected_data[idx].name_area)
            state.output_opt_list = state.output_opt_list.filter(item => item.name_area != state.collected_data[idx].name_area)
            state.input_opt_list = state.input_opt_list.filter(item => item.name_area != state.collected_data[idx].name_area)
            state.collected_data.splice(idx, 1)
        },
        setIOOptMapping(state, idx){
            const test = "y_" + state.output_opt_show.length
            state.output_opt_list[idx].mapping_area = test
            state.output_opt_show[idx].mapping_area = test
        },
        // 24.02.26 이상원 추가
        setIOutputNameOptList(state, payload){
            const {idx, newValue} = payload;
            state.output_opt_list[idx].name_opt = newValue
            state.input_opt_list[idx].name_opt = newValue
        },
        pushIOShowOpt(state, value){
            if(value == 'i') {
                state.input_opt_show.push(-1)
            }else{
                state.output_opt_show.push(-1)
            }
        },
        popIOShowOpt(state, value){
            if(value == 'i') {
                state.input_opt_show.pop()
            }else{
                state.output_opt_show.pop()
            }
        },
        setDatasetTime(state, value){
            state.start_dt = value.start_dt
            state.end_dt = value.end_dt
        },
        fillMissingVal(state, value){
            state.collected_data.forEach(obs => {
                const type = obs.type_obs
                obs.data_list.forEach(data => {
                    if(type == 'rf'){                       
                        if (isNaN(data.rf) || data.rf < 0) {                        
                            data.rf = value;
                        }
                    }else if(type == 'weather'){
                        if (isNaN(data.tmp) || data.tmp <= -99) {
                            data.tmp = value;
                        }
                        if (isNaN(data.hmd) || data.hmd < 0) {
                            data.hmd = value;
                        } 
                    }else if(type == 'dam'){
                        if (isNaN(data.iqty) || data.iqty < 0) {
                            data.iqty = value;
                        }
                        if (isNaN(data.rsqty) || data.rsqty < 0) {
                            data.rsqty = value;
                        } 
                        if (isNaN(data.tdqty) || data.tdqty < 0) {
                            data.tdqty = value;
                        } 
                    }else if(type == 'flux'){
                        if (isNaN(data.flux) || data.flux < 0) {                        
                            data.flux = value;
                        }
                    }else if(type == 'wl'){
                        if (isNaN(data.wl) || data.wl < 0) {                        
                            data.wl = value;
                        }
                    }
                })
            })
        },
        returnMissingVal(state){
            state.collected_data.forEach(obs => {
                const type = obs.type_obs
                obs.data_list.forEach(data => {
                    if(data.kind == 'missing_val'){
                        if(type == 'rf'){                                          
                            data.rf = -99;
                        }else if(type == 'weather'){
                            data.tmp = -99;
                            data.hmd = -99;
                        }else if(type == 'dam'){
                            data.iqty = -99;
                            data.rsqty = -99;
                            data.tdqty = -99;
                        }else if(type == 'flux'){                    
                            data.flux = -99;

                        }else if(type == 'wl'){                     
                            data.wl = -99;
                        }
                    }                    
                })
            })
        },
        setInputOptShow(state, value){
            state.input_opt_show = value
        },
        setOutputOptShow(state, value){
            state.output_opt_show = value
        },
        initDatasetState(state){
            state.file_list = []
            state.folder_list = []
            state.foldername = ''
            state.dataset_list = []
            state.selected_dataset = -1

            state.csvList = [] // CSV 데이터 리스트
            state.csvData = []
            state.pagedData = [] // 현재 페이지에서 보여주는 데이터
            state.currentPage = 1
            state.totalPages = 1
            state._currentPage = null
            state._totalPages = null
            state.CSVcurrentPage = 1
            state.CSVtotalPages = 1

            state.obs_list = []
            state.obs_type = []
            state.collected_data = []
            state.output_opt_list = []
            state.input_opt_list = []
            
            state.input_opt_show = [-1]
            state.output_opt_show = [-1]
            state.start_dt = ''
            state.end_dt = ''
        },
        setCheckedObsList(state, value){
            state.checked_obs_list.push(value)
        },
        setUncheckedObsList(state, index){
            state.checked_obs_list.splice(index, 1)
        },
        clearCheckedObsList(state){
            state.checked_obs_list = []
        },

        /* 240221 김선우 - output 체크 & 체크해제, 나머지 변수는 전부 input */
        handleCheckedOutputOpt(state, value){
            if(state.output_opt_show[0] == -1){
                state.output_opt_show = []
            }
            let isCheckOut = false
            for ( let i = 0; i < state.output_opt_show.length; i++  ){
                // if(state.output_opt_show[i]['idx_area'] == value['idx_area']){
                if(state.output_opt_show[i]['name_area'] == value['name_area']){
                    state.output_opt_show.splice(i, 1)
                    isCheckOut = true
                }
            }
            if (!isCheckOut){
                state.output_opt_show.push(value)
            }

            const difference = state.input_opt_list.filter(item => 
                !state.output_opt_show.some(o => 
                        o.idx_area === item.idx_area &&
                        o.name_opt === item.name_opt &&
                        o.type_data === item.type_data
                    ));
            state.input_opt_show = [...difference]
        },
        /* 240221 김선우 사용자 커스텀 데이터 추가(행) */
        addCustomRowData(state, value){
            if(state.collected_data.length == value.length){
                
                for(let i = 0; i < state.collected_data.length; i++){
                    state.collected_data[i].data_list = [...state.collected_data[i].data_list, ...value[i].data_list]
                }
            }else{
                alert('데이터 양식이 맞지 않습니다!')
            }
            
        },
        /* 240221 김선우 사용자 커스텀 데이터 추가(열) */
        addCustomColData(state, value){
            for(let i = 0; i < value.length; i++){
                state.collected_data.push(value[i])
            }
        },
        /* 240222 김선우 사용자 커스텀 데이터(열) 추가시 관측소 정보 input / output에 추가  */
        addCustomOBSIO(state, value){
            // state.input_opt_list = [...state.input_opt_list, ...value]
            // state.output_opt_list = [...state.output_opt_list, ...value]
            let obs_list = []
            for (let i = 0; i < value.length; i++){
                obs_list.push({
                    idx_area : value[i].idx_area,
                    name_opt : value[i].name_area,
                    type_data : value[i].type_data
                })
            }
            state.input_opt_list = [...state.input_opt_list, ...obs_list]
            state.output_opt_list = [...state.output_opt_list, ...obs_list]
        }, 
        /* 240222 김선우 Input / output 데이터 초기화 */
        initIOSettings(state){
            state.input_opt_list = []
            state.output_opt_list = []
            state.input_opt_show = []
            state.output_opt_show = []
        },
        setSpecCollected(state, payload){
            const { idx, value } = payload
            state.collected_data[idx]['mapping_area'] = value
            state.output_opt_list[idx]['mapping_area'] = value
            state.input_opt_list[idx]['mapping_area'] = value
        },

    },
    actions: {
      setFileList : ({commit}, value) => commit("setFileList", value),
      setFolderList : ({commit}, value) => commit("setFolderList", value),
      setFolderName : ({commit}, value) => commit("setFolderName", value),
      setDatasetList : ({commit}, value) => commit("setDatasetList", value),
      setDataset : ({commit}, value) => commit("setDataset", value),
      setCSVList : ({commit}, value) => commit("setCSVList", value),
      setPagedData : ({commit}, value) => commit("setPagedData", value),
      setCurrentPage : ({commit}, value) => commit("setCurrentPage", value),
      setDateTotalPages : ({commit}, value) => commit("setDateTotalPages", value),
      setDateCurrentPage : ({commit}) => commit("setDateCurrentPage"),
      setCSVCurrentPage : ({commit}, value) => commit("setCSVCurrentPage", value),
      setCSVtotalPages : ({commit}, value) => commit("setCSVtotalPages", value),
      settotalPages : ({commit}, value) => commit("settotalPages", value),
      setCSVData : ({commit}, value) => commit("setCSVData", value),
      setPrevPage : ({commit}) => commit("setPrevPage"),
      setNextPage : ({commit}) => commit("setNextPage"),
      setCSVPrevPage : ({commit}) => commit("setCSVPrevPage"),
      setCSVNextPage : ({commit}) => commit("setCSVNextPage"),
      setObsList : ({commit}, value) => commit("setObsList", value),
      setObsListClear : ({commit}) => commit("setObsListClear"),
      setObsType : ({commit}, value) => commit("setObsType", value),
      setDataOver : ({commit}, value) => commit("setDataOver", value),
      setCollectedData : ({commit}, value) => commit("setCollectedData", value),
      setIOOptList : ({commit}, value) => commit("setIOOptList", value),
      delChkOptList : ({commit}, idx) => commit("delChkOptList", idx),
      setIOOptMapping : ({commit}, idx) => commit("setIOOptMapping", idx),
      pushIOShowOpt : ({commit}, value) => commit("pushIOShowOpt", value),
      popIOShowOpt : ({commit}, value) => commit("popIOShowOpt", value),
      setDatasetTime : ({commit}, value) => commit("setDatasetTime", value),
      fillMissingVal : ({commit}, value) => commit("fillMissingVal", value),
      returnMissingVal : ({commit}) => commit("returnMissingVal"),
      setInputOptShow : ({commit}, value) => commit("setInputOptShow", value),
      setOutputOptShow : ({commit}, value) => commit("setOutputOptShow", value),
      initDatasetState: ({commit}) => commit("initDatasetState"),
      setCheckedObsList : ({commit}, value) => commit("setCheckedObsList", value),
      setUncheckedObsList : ({commit}, index) => commit("setUncheckedObsList", index),
      clearCheckedObsList : ({commit}, value) => commit("clearCheckedObsList", value),

      /* 240221 ~ 240222 김선우 추가 */
      handleCheckedOutputOpt : ({commit}, value) => commit("handleCheckedOutputOpt", value),
      addCustomRowData: ({commit}, value) => commit("addCustomRowData", value),
      addCustomColData: ({commit}, value) => commit("addCustomColData", value),
      addCustomOBSIO: ({commit}, value) => commit("addCustomOBSIO", value),
      initIOSettings: ({commit}) => commit("initIOSettings"),
      /* 2024.02.26 이상원 추가 */
      setIOutputNameOptList: ({commit}, payload) => commit("setIOutputNameOptList", payload),
      /* 20.24.02.28 이상원 추가 */
      setSpecCollected: ({commit}, payload) => commit("setSpecCollected", payload),
    },

  };

  
  export default MapDataset;
  