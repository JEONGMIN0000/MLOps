import * as Cesium from "cesium";

const MapEntity = {
  namespaced: true,
  state: {
    // 홍수종합정보 - 침수피해 정보 - 도시침수(내수)
    floodInCityEntities: [],
    floodInCityEntitiesHandler: null,

    // 홍수종합정보 - 침수피해 정보 - 도시침수 가시화
    floodImagePrimitive: null,
    floodImageMarkers: [],
    floodImageEntitiesHandler: null,

    // 홍수종합정보 - 침수피해 정보 - 하천수위 가시화
    floodWaveEntities: [],
  },
  getters: {
  },
  mutations: {
    initEntityHandler: (state, _viewer) => {
      if (!state.floodInCityEntitiesHandler) {
        state.floodInCityEntitiesHandler = new Cesium.ScreenSpaceEventHandler(_viewer.canvas);
      }

      if (!state.floodImageEntitiesHandler) {
        state.floodImageEntitiesHandler = new Cesium.ScreenSpaceEventHandler(_viewer.canvas);
      }
    },

    setFloodImagePrimitive: (state, primitive) => {
      state.floodImagePrimitive = primitive;
    },

    clearFloodImagePrimitive: (state) => {
      state.floodImagePrimitive = null;
    },

    clearFloodWaveEntities: (state) => {
      state.floodWaveEntities = [];
    },

    clearFloodImageMarkers: (state) => {
      state.floodImageMarkers = [];
    },

    clearFloodInCityEntities: (state) => {
      state.floodInCityEntities = [];
    },
  },
  actions: {
  }
}

export default MapEntity;