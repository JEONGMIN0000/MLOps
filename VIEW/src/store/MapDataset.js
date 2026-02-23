const MapDataset = {
    namespaced: true,
    state: {
        createReq: null,   // BuildCreateReq
        buildId: null,     // 서버에서 받은 id
    },
    getters: {
        createReq: (state) => state.createReq,
        buildId: (state) => state.buildId,
        isReady: (state) => !!state.createReq,
    },
    mutations: { 
        SET_CREATE_REQ(state, payload) { //데이터셋 구성 메타정보 설정
            state.createReq = payload;
        },
        SET_BUILD_ID(state, id) { // 데이터셋 build id 설정
            state.buildId = id;
        },
        CLEAR(state) { // 데이터셋 상태 정보 초기화
            state.createReq = null;
            state.buildId = null;
        }, 
    },
    actions: {
        setCreateReq({ commit }, payload) { commit("SET_CREATE_REQ", payload); },
        setBuildId({ commit }, id) { commit("SET_BUILD_ID", id);},
        clear({ commit }) { commit("CLEAR");},
    },

  };

  
  export default MapDataset;
  