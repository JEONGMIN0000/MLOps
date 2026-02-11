// import axios from 'axios'

const MapOBS = {
    namespaced: true,
    state: {
        obsInfoList : [],
        isOBSPopupOn : false,
    },
    getters: {
        obsInfo :  () => {
            return {
                addr_area:"",
                code_area: "",
                grid_x:0,
                grid_y:0,
                idx_area: 0,
                name_area: "",
                type_api:"",
                type_data: "",
                type_depart: ""
            }
        }
    },
    mutations: {      
        setOBSList(state, value) {// 모델 설정 리스트에서 선택
            state.obsInfoList = value
        },
        handleOBSPopup(state, value){
            state.isOBSPopupOn = value
        }
    },
    actions: {
      setOBSList : ({commit}, value) => commit("setOBSList", value),
      handleOBSPopup : ({commit}, value) => commit("handleOBSPopup", value)
    },
  };
  export default MapOBS;
  