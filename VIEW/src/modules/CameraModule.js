import * as Cesium from "cesium";
//import CoordinateModule from "./CoordinateModule";

const CameraModule = {
  /**
		 * @method      CameraModule.move
		 * @description 지정한 좌표로 카메라가 이동합니다.
     * @param     {Object} _camera Cesium Camera
		 * @param 		{Number} _longitude 카메라 위치 경도
		 * @param 		{Number} _latitude 카메라 위치 위도
		 * @param 		{Number} _height 카메라 위치 높이
		 * @param 		{Number} _heading (optional)카메라 heading 각도(degree)
		 * @param 		{Number} _pitch (optional)카메라 pitch 각도(degree)
		 * @param 		{Number} _roll (optional)카메라 roll 각도(degree)
		 * @example
		 * CameraModule.move(126.78693, 35.01813, 5500.0);
		 */
  move: (_camera, _longitude, _latitude, _height, _heading, _pitch, _roll) => {
    const heading = (!_heading) ? 5.292761866221532 : _heading;    
    const roll = (!_roll) ? 5.580071605024128 : _roll;
    
    _camera.flyTo({
      destination : Cesium.Cartesian3.fromDegrees(_longitude, _latitude, _height),
      orientation: {
            heading : heading,
            // pitch : pitch,
            roll : roll
        },
      duration: 3,
    });
  },
  
  /**
   * @method      CameraModule.zoomIn
   * @description 카메라를 일정 거리 만큼 줌 인 합니다.
   * @param     {Object} _camera Cesium Camera
   * @param 		{Number} _amount (optional)카메라 줌 인 거리
   * @example
   * CameraModule.zoomIn(10.0);
   */
  zoomIn: (_camera, _amount) => {
    if (_amount) {
      _camera.zoomIn(_amount);
    } else {
      _camera.zoomIn(CameraModule.getCameraDistance(_camera) / 15.0);
    }
  },

  /**
   * @method      CameraModule.zoomOut
   * @description 카메라를 일정 거리 만큼 줌 아웃 합니다.
   * @param     {Object} _camera Cesium Camera
   * @param 		{Number} _amount (optional)카메라 줌 아웃 거리
   * @example
   * CameraModule.zoomOut(10.0);
   */
  zoomOut : function(_camera, _amount) {

    if (_amount) {
      _camera.zoomOut(_amount);
    } else {
      _camera.zoomOut(CameraModule.getCameraDistance(_camera) / 15.0);
    }
  },
  
  /**
   * @method      CameraModule.zoomTo
   * @description 지정한 객체 위치로 카메라가 이동합니다.
   * @param     {Object} _viewer Cesium Viewer
   * @param 		{Object} _target 지정 대상 객체
   * @param 		{Array} _options (optional)카메라 각도 [Heading, Pitch, Range]
   * @example
   * const model = EntityModule.addGLTF(...);
   * CameraModule.zoomTo(model);
   */
  zoomTo: (_viewer, _target, _options) => {
    if (_options) {
      _viewer.zoomTo(
        _target,
        new Cesium.HeadingPitchRange(Cesium.Math.toRadians(_options[0]),
                       Cesium.Math.toRadians(_options[1]),
                       _options[2])
      );
    } else {
      _viewer.zoomTo(_target);
    }
  },
  
  /**
   * @method 		CameraModule.getCameraDistance
   * @description 지구 타원체 표면으로부터 카메라까지의 거리를 반환합니다.
   * @param     {Object} _camera Cesium Camera
   * @return 		{Number} 지구 타원체 표면과 카메라 간 거리
   * @example
   * const distance = CameraModule.getCameraDistance();
   */
  getCameraDistance: (_camera) => {

    const earthRadius = (Cesium.Ellipsoid.WGS84.maximumRadius + Cesium.Ellipsoid.WGS84.minimumRadius) / 2.0;
    //const boundingSphere = new Cesium.BoundingSphere(Cesium.Cartesian3.ZERO, earthRadius);

    const positionToZero = Cesium.Cartesian3.distance(_camera.position, Cesium.Cartesian3.ZERO);

    return positionToZero - earthRadius;
  },

  /**
   * @method 		CameraModule.getCameraPosition
   * @description 현재 카메라의 위치를 반환합니다.
   * @param     {Object} _camera Cesium Camera
   * @return 		{Object} 현재 카메라의 위치(Cartesian)
   * @example
   * const distance = CameraModule.getCameraPosition();
   */
  getCameraPosition: (_camera) => {
    return _camera.position;
  },
  
  /**
   * @method 		CameraModule.viewNorth
   * @description 카메라가 정북 방향을 바라보도록 설정합니다.
   * @param   {Object} _viewer Cesium Viewer
   * @param   {Object} _camera Cesium Camera
   * @example
   * CameraModule.viewNorth();
   */
  viewNorth: (_viewer, _camera) => {
    //$(".mapCtrl-box .compass-btn").css({"transform" : "rotate("+Math.round( Cesium.Math.toDegrees(_camera.heading))+"deg)"});

    // _viewer.scene.camera.flyTo({
    // 	destination : _camera.position,
    //     orientation: {
    //         heading : 0.0,
    //         pitch : _viewer.scene.camera.pitch,
    //         roll : _viewer.scene.camera.roll
    //     },
    // 	duration: 1.5
    // });

    // 바라보는 지점 (화면 중심점) Cartesian 좌표 반환
    const screenWidth = _viewer.scene.canvas.width;
    const screenHeight = _viewer.scene.canvas.height;

    if (!_viewer.scene.pickPositionSupported) {
        return;
    }

    const center = _viewer.scene.pickPosition(new Cesium.Cartesian2(screenWidth*0.5, screenHeight*0.5));
    if (!center) {
        return;
    }

    // 현재 카메라 위치 반환
    const current = _camera.position;
    const viewDistance = Cesium.Cartesian3.distance(current, center);
    
    const offset = new Cesium.HeadingPitchRange(
        Cesium.Math.toRadians(0.0), 
        _camera.pitch, 
        viewDistance
    );

    _camera.lookAt(center, offset);
    _camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
  },

  /**
   * @description 카메라 모드를 설정한다 ("2d", "3d")
   * @param {Object} _camera Cesium Camera
   * @param {String} type 카메라 설정 타입 ("2d", "3d")
   */
  mode: (_camera, type) => {
    if (type === "3d") {
      _camera.flyTo({
        destination: _camera.position,
        orientation: {
          heading: _camera.heading,
          pitch: Cesium.Math.toRadians(-30),
          roll: _camera.roll
        },
        duration: 1
      });
    } else {
      _camera.flyTo({
        destination: _camera.position,
        orientation: {
          heading: _camera.heading,
          pitch: Cesium.Math.toRadians(-90),
          roll: _camera.roll
        },
        duration: 1
      });
    }
  }
};

export default CameraModule;