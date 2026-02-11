import * as Cesium from "cesium";
import { CESIUM_ACCESS_TOKEN } from "@/consts/context/Config";
import Terrains from "@/consts/Terrains";
import Tilesets from "@/consts/Tilesets";

const MapViewer = {
  namespaced: true,
  state: {
    viewer: null,
    is2D: false,
  },
  getters: {
    getViewer: (state) => (state.viewer),
    is2D: (state) => (state.is2D)
  },
  mutations: {
    initViewer: (state) => {
      window.CESIUM_BASE_URL = "/src/consts/cesium/";
      Cesium.Ion.defaultAccessToken = CESIUM_ACCESS_TOKEN;
      const viewer = new Cesium.Viewer("cesiumContainer", {
        //requestRenderMode: true,
        //maximumRenderTimeChange: 5,
        scene3DOnly: true,

        infoBox: false,
        selectionIndicator: false,
        fullscreenButton: false,
        baseLayerPicker: false,
        homeButton: false,
        sceneModePicker: false,
        navigationHelpButton: false,
        contextOptions: {
          webgl: { preserveDrawingBuffer: true }
        },
        navigationInstructionsInitiallyVisible: false,
        clock: {
          clockRange: Cesium.ClockRange.LOOP_STOP,
          currentTime: Cesium.JulianDate.fromIso8601("2021-03-10T14:00:00Z")
        },
        geocoder: false,
        timeline: false,
        animation: false,
        toolbar: false,
        terrainProvider: Terrains.floodInCityTerrain
      });
      viewer.scene.logarithmicDepthBuffer = false;
      viewer.scene.globe.depthTestAgainstTerrain = true;
      viewer.scene.globe.tileCacheSize = 1000;
      viewer.scene.backgroundColor = Cesium.Color.BLACK;
      viewer.scene.contextOptions = {
        allowTextureFilterAnisotropic: false,
        webgl: {
          antialias: false
        }
      };
      viewer.clock.shouldAnimate = false; //애니메이션 정지
      viewer.clock.multiplier = 1800;

      // 세슘 로고 삭제
      viewer._cesiumWidget._creditContainer.parentNode.removeChild(viewer._cesiumWidget._creditContainer);

      state.viewer = viewer;
    },

    /**
     * @description 지도 모드를 설정한다.
     * @param {*} is2D (true: 2D, false: 3D)
     */
    setViewerToggle: (state, is2D) => {
      state.is2D = is2D;

      if (state.is2D) {
        // 도시건물 숨기기
        const cityTileSet = Tilesets.floodInCityTileSet;
        if (cityTileSet.show) {
          cityTileSet.show = false;
        }
      }
    },

    /**
     * @description TerrainProvider를 설정한다.
     * @param   {Cesium.CesiumTerrainProvider} terrain 
     */
    setTerrainProvider: (state, terrain) => {
      const viewer = state.viewer;
      viewer.scene.globe = new Cesium.Globe();
      viewer.scene.globe.terrainProvider = terrain;
    },

    /**
     * @description ImageryProvider를 설정한다.
     * @param {Cesium.WebMapTileServiceImageryProvider} imagery 
     */
    setImageryProvider: (state, imagery) => {
      const viewer = state.viewer;

      // 지도 초기화
      for(let i = 0; i < viewer.imageryLayers.length; i++) {
        if(viewer.imageryLayers.get(i).imageryProvider.url && 
          viewer.imageryLayers.get(i).imageryProvider.url.indexOf("vworld") > -1) {
          viewer.imageryLayers.remove(viewer.imageryLayers.get(i));
          break;
        }
      }

      // 설정한 지도로 변경
      viewer.imageryLayers.addImageryProvider(imagery);
    }
    },
    actions: {
      initViewer: (context) => {
        context.commit("initViewer");
      }
    }
}

export default MapViewer;