import * as Cesium from "cesium";

const CoordinateModule = {
  /**
		 * @method      CoordinateModule.getScreenToMap
		 * @description 화면 좌표를 지형 피킹 좌표로 변환합니다.
     	 * @param     {Object} _viewer Cesium Viewer
		 * @param 		{Number} _screenX 화면 좌표 X
		 * @param 		{Number} _screenY 화면 좌표 Y
		 * @return 		{Array} 지형 피킹 지점 좌표(Cartesian)
		 */
     getScreenToMap: (_viewer, _screenX, _screenY) => {

			if (!_viewer.scene.pickPositionSupported) {
				return null;
			}

			const pick = _viewer.scene.pickPosition(new Cesium.Cartesian2(_screenX, _screenY));
			if (typeof pick == 'undefined') {
				return null;
			}

			return pick;
		},

		/**
		 * @method      CoordinateModule.convertCartesianToLLA
		 * @description Cartesian 좌표를 경도, 위도, 고도 좌표로 반환합니다.
		 * @param 		{Cesium.Cartesian3} _cartesian Cartesian 좌표
		 * @return 		{Object} 변환된 경도, 위도, 고도 좌표 { longitude, latitude, altitude }
		 */
		convertCartesianToLLA: (_cartesian) => {
			const m_f = 1.0 / 298.257223563;
			const m_a = 6378137.000000000;
			const m_b = m_a * (1.0 - m_f);
			const m_e = Math.sqrt((m_a * m_a - m_b * m_b) / (m_a * m_a));
			
			// calculations:
			let ep = Math.sqrt((m_a * m_a - m_b * m_b) / (m_b * m_b));
			let p = Math.sqrt(_cartesian.x * _cartesian.x + _cartesian.y * _cartesian.y);
			let th = Math.atan2(m_a * _cartesian.z, m_b * p);//geocentric latitude
			
			let longitude = Math.atan2(_cartesian.y, _cartesian.x);
			let latitude = Math.atan2((_cartesian.z + ep * ep * m_b * Math.pow(Math.sin(th), 3)), (p - m_e * m_e * m_a * Math.pow(Math.cos(th), 3)));
			let N = m_a / Math.sqrt(1 - m_e * m_e * Math.pow(Math.sin(latitude), 2));
			let altitude = p / Math.cos(latitude) - N;
		
			// return lon in range [0,2*pi)
			longitude = longitude % (2 * Math.PI);
		
			latitude *= 180 / Math.PI;
			longitude *= 180 / Math.PI;
			
			return({ longitude:longitude, latitude:latitude, altitude:altitude });
		},

		/**
		 * @method      CoordinateModule.convertLLAToCartesian
		 * @description 경도, 위도, 고도 좌표를 Cartesian 좌표로 반환합니다.
		 * @param 		{Object} _lla 위도,경도,고도 { longitude, latitude, altitude }
		 * @return 		{Cesium.Cartesian3} 변환된 Cartesian 좌표
		 */
		convertLLAToCartesian: (_lla) => {
			const m_f = 1.0 / 298.257223563;
			const m_a = 6378137.000000000;
			const m_b = m_a * (1.0 - m_f);
			const m_e = Math.sqrt((m_a * m_a - m_b * m_b) / (m_a * m_a));
			
			_lla.longitude *= Math.PI / 180;
			_lla.latitude *= Math.PI / 180;
			
			let N = m_a / Math.sqrt(1 - m_e * m_e * Math.pow(Math.sin(_lla.latitude), 2));
			
			// results:
			const x = (N + _lla.altitude) * Math.cos(_lla.latitude) * Math.cos(_lla.longitude);
			const y = (N + _lla.altitude) * Math.cos(_lla.latitude) * Math.sin(_lla.longitude);
			const z = ((1 - m_e * m_e) * N + _lla.altitude) * Math.sin(_lla.latitude);

			return ( new Cesium.Cartesian3(x, y, z) );
		},

		/**
		 * @method      CoordinateModule.convertCartesianToTM
		 * @description Cartesian 좌표를 TM 좌표로 반환합니다.
		 * @param 		{Number} _x Cartesian 좌표 X
		 * @param 		{Number} _y Cartesian 좌표 Y
		 * @param 		{Number} _z Cartesian 좌표 Z
		 * @return 		{Object} 변환된 TM 좌표
		 */
		convertCartesianToTM: (_x, _y, _z) => {

			const LLA = Cesium.Cartographic.fromCartesian(new Cesium.Cartesian3(_x, _y, _z));
			const projection = new Cesium.WebMercatorProjection(Cesium.Ellipsoid.WGS84);
			return projection.project(LLA);
		},

		/**
		 * @description 특정좌표(위도 또는 경도)를 GPS 문자열로 변환한다.
		 * @param 		{Number} _pos Latitude or Longitude
		 * @returns		{String} 변환된 GPS 문자열
		 */
		convertLLAToGpsFormat: (_pos) => {
			const rtt = String(_pos).split('.')[0];
			const mnt = ("0." + parseInt(String(_pos).split('.')[1])) * 60;
			const sec = (mnt - parseInt(mnt)) * 60;

			return rtt + "˚" + mnt.toFixed(2) + "'" + sec.toFixed(4) + '"';
		}
};

export default CoordinateModule;