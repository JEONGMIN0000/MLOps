import * as Cesium from "cesium";

const MapCamera = {
  namespaced: true,
  state: {
    camera: null,               // Cesium 카메라 객체
    earthBoundingSphere: null,  // 지구 타원체 반경

    PITCH_MIN: -10.0,           // 카메라 상하 최소 각도
    PITCH_MAX: 85.0,            // 카메라 상하 최대 각도

    cameraRotation: 0,          // 카메라 각도 (Degree)
  },
  getters: {
    getCamera: (state) => {
      return state.camera;
    },
    getCameraRotation: (state) => {
      return state.cameraRotation;
    }
  },
  mutations: {
    /**
     * @description 카메라 초기화
     * @param {Object} _viewer   Cesium Viewer
     */
    initCamera: (state, _viewer) => {
      // 카메라 객체 설정
      state.camera = _viewer.scene.camera;

      // 지구 타원체 반경 설정
      // const earthRadius = (Cesium.Ellipsoid.WGS84.maximumRadius + Cesium.Ellipsoid.WGS84.minimumRadius) / 2.0;
      // state.earthBoundingSphere = new Cesium.BoundingSphere(Cesium.Cartesian3.ZERO, earthRadius);

      // 카메라 상하 각도 제한 설정
      state.camera.changed.addEventListener( () => {

        state.cameraRotation = Math.round(Cesium.Math.toDegrees(state.camera.heading));

        if (state.camera._suspendTerrainAdjustment) {
          state.camera._suspendTerrainAdjustment = false;
          state.camera._adjustHeightForTerrain();
        }
            
        let pitch = state.camera.pitch;

        if (pitch > state.PITCH_MAX || pitch < state.PITCH_MIN) {
          
          _viewer.scene.screenSpaceCameraController.enableTilt = false;
            if(pitch > state.PITCH_MAX ) { 
                pitch = state.PITCH_MAX; 
            } else if(pitch < state.PITCH_MIN) {
                pitch = state.PITCH_MIN;
            }

            const destination = Cesium.Cartesian3.fromRadians(
              state.camera.positionCartographic.longitude,
              state.camera.positionCartographic.latitude,
              state.camera.positionCartographic.height,       // 기존 Math.max(state.camera.positionCartographic.height, minHeight)
            );

            state.camera.setView({
                destination: destination,
                orientation: { pitch: pitch }
            });
            _viewer.scene.screenSpaceCameraController.enableTilt = true;
        }
      });
    },

    setCameraRotation: (state) => {
      state.cameraRotation = Math.round(Cesium.Math.toDegrees(state.camera.heading));
    }
  },
  actions: {
  }
}

export default MapCamera;