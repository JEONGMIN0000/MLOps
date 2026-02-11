import * as Cesium from 'cesium';

const EntityModule = {
    /**
		 * @method      EntityModule.addPoint
		 * @description 포인트 엔티티를 추가합니다.
     * @param     {Object} _viewer Cesium Viewer
		 * @param 		{Number} _longitude 포인트 위치(경도)
		 * @param 		{Number} _latitude 포인트 위치(위도)
		 * @param 		{Number} _height 포인트 위치(고도)
		 * @param 		{Number} _pixelSize 포인트 크기(Pixels)
		 * @param 		{Number} _color 포인트 색상
		 * @param 		{Object} _options 포인트 속성 지정 객체 (optional)
		 * @return 		{Object} 생성한 포인트 엔티티
		 */
		addPoint: (_viewer, _positions, _pixelSize, _color, _options) => {
			
			console.log(_positions);

			// Create Request Options
			const property = {
				pixelSize : _pixelSize,
				color : _color
			};
			if (typeof _options == 'object') {
				Object.assign(property, _options);
			}

			// Create Point
			const point = _viewer.entities.add({
				position: Cesium.Cartesian3.fromDegrees(_positions[0], _positions[1], _positions[2]),
				point : property
			});

			return point;
		},

		/**
		 * @method      EntityModule.addBillboard
		 * @description 빌보드 엔티티를 추가합니다.
     * @param     {Object} _viewer Cesium Viewer
		 * @param			{String} _name Entity 이름
		 * @param 		{Number} _longitude 빌보드 위치(경도)
		 * @param 		{Number} _latitude 빌보드 위치(위도)
		 * @param 		{Number} _height 빌보드 위치(고도)
		 * @param 		{Number} _image 적용 이미지 URL
		 * @param 		{Object} _options 빌보드 속성 지정 객체 (optional)
		 * @return 		{Object} 생성한 빌보드 엔티티
		 */
		addBillboard: (_viewer, _name, _longitude, _latitude, _height, _image, _options) => {

			// Create Request Options
			const property = {
				image : _image
			};
			if (typeof _options == 'object') {
				Object.assign(property, _options);
			}

			// Create Point
			const billboard = _viewer.entities.add({
				name: _name,
				position : Cesium.Cartesian3.fromDegrees(_longitude, _latitude, _height),
				billboard : property
			});

			return billboard;
		},

		/**
		 * @method      EntityModule.addPolyline
		 * @description 라인 엔티티를 추가합니다.
     * @param     {Object} _viewer Cesium Viewer
		 * @param 		{Array} _positions 라인 구성 좌표 리스트
		 * @param 		{Object} _color 라인 색상
		 * @param 		{Number} _width 라인 두께
		 * @param 		{Object} _options 라인 속성 지정 객체 (optional)
		 * @return 		{Object} 새로 생성 된 라인 객체
		 * @example
		 * const positions = [
		 *	[129.12876, 35.17473, 2123.23678],
		 *	[129.12433, 35.17225, 1860.27390],
		 *	[129.12867, 35.16921, 2007.63507]
	 	 * ];
		 * EntityModule.addPolyline(positions, Cesium.Color.Blue, 3, {
		 *	clampToGround : true
		 * });
		 */
		addPolyline: (_viewer, _positions, _color, _width, _options) => {

			// Create Position Array
			const nPosition = _positions.length;
			const positions = [];
			for (let i=0; i<nPosition; i++) {
				positions.push(new Cesium.Cartesian3.fromDegrees(_positions[i][0], _positions[i][1], _positions[i][2]));
			}

			// Create Request Options
			const property = {
				positions : positions,
				width : _width,
				material : _color
			};

			if (typeof _options == 'object') {
				Object.assign(property, _options);
			}

			return _viewer.entities.add({
				polyline : property
			});
		},

		/**
		 * @method      EntityModule.addPolygon
		 * @description 폴리곤 엔티티를 추가합니다.
     * @param     {Object} _viewer Cesium Viewer
		 * @param 		{Array} _positions 폴리곤 구성 좌표 리스트
		 * @param 		{Object} _color 폴리곤 색상
		 * @param 		{Object} _options 폴리곤 속성 지정 객체 (optional)
		 * @return 		{Object} 새로 생성 된 폴리곤 객체
		 * @example
		 * const positions = [
		 * 	[129.12876, 35.17473, 2123.23678],
		 * 	[129.12433, 35.17225, 1860.27390],
		 * 	[129.12867, 35.16921, 2007.63507] ];
		 * EntityModule.addPolygon(positions, Cesium.Color.Blue, {
		 *	clampToGround : true
		 * });
		 */
		addPolygon: (_viewer, _positions, _color, _options) => {

			// Create Position Array
			const nPosition = _positions.length;
			const positions = [];
			for (let i=0; i<nPosition; i++) {
				positions.push(new Cesium.Cartesian3.fromDegrees(_positions[i][0], _positions[i][1], _positions[i][2]));
			}

			// Create Request Options
			const property = {
				hierarchy : positions,
				material : _color
			};
			if (typeof _options == 'object') {
				Object.assign(property, _options);
			}

			// Create Point
			const polygon = _viewer.entities.add({
				polygon : property
			});

			return polygon;
		},

		/**
		 * @method      EntityModule.addLabel
		 * @description 라벨 엔티티를 추가합니다.
     * @param     {Object} _viewer Cesium Viewer
		 * @param 		{Object} _position 라벨 위치(Cartesian)
		 * @param 		{String} _text 라벨 텍스트 글꼴
		 * @param 		{Object} _options (optional)라벨 속성 지정 객체
		 */
		addLabel: (_viewer, _position, _text, _options) => {

			// Create Request Options
			const property = {
				text : _text,
			};
			if (typeof _options == 'object') {
				Object.assign(property, _options);
			}

			// Create Point
			const label = _viewer.entities.add({
				position : _position,
				label : property
			});

			return label;
		},

		/**
		 * @method      EntityModule.addPath
		 * @description 버텍스 단위 색상 지정이 가능한 라인 형태의 Path 객체를 추가합니다.
     * @param     {Object} _viewer Cesium Viewer
		 * @param 		{Array} _positions Path 구성 좌표 리스트
		 * @param 		{Number} _width Path 라인 두께
		 * @param 		{Array} _colors Path 버텍스 별 색상 리스트
		 * @param 		{Function} _callback 렌더링 준비 완료 후 호출할 콜백 함수
		 * @return 		{Object} 새로 생성 된 라인 객체
		 */
		addPath: (_viewer, _positions, _width, _colors, _callback) => {

			// Create Positions Array
			const positions = [];
			for (let i=0; i<_positions.length; i++) {
				positions.push(new Cesium.Cartesian3.fromDegrees(_positions[i][0], _positions[i][1], _positions[i][2]));
			}

			const primitive = new Cesium.Primitive({

				geometryInstances : new Cesium.GeometryInstance({
					geometry : new Cesium.PolylineGeometry({
						positions : positions,
						width : _width,
						vertexFormat : Cesium.PolylineColorAppearance.VERTEX_FORMAT,
						colors: _colors,
						colorsPerVertex: true
					}),
					id : "path"
				}),
				releaseGeometryInstances : false,
				appearance : new Cesium.PolylineColorAppearance({
					translucent : true
				})
			});

			if (typeof _callback == "function") {
				primitive.readyPromise.then(_callback);
			}

			_viewer.scene.primitives.add(primitive);

			return primitive;
		},

		/**
		 * @method      EntityModule.getProperty
		 * @description 지정한 엔티티의 프로퍼티 값을 반환합니다.
		 * @param 		{Object} _targetEntity 설정 엔티티
		 * @param 		{String} _propertyName 프로퍼티 명칭
		 * @return 		{Object} 프로퍼티 반환 내용
		 */
		getProperty: (_targetEntity, _propertyName) => {

			if (_targetEntity == null) {
				return null;
			}

			if (!_targetEntity.properties) {
				return null;
			}

			const property = _targetEntity.properties[_propertyName];
			if (property == null) {
				return null;
			}

			return property._value;
		},

		/**
		 * @method  	EntityModule.getPosition
		 * @description 엔티티 위치를 반환합니다.
		 * @param 		{Object} _entity 위치를 반환 엔티티 객체
		 * @param 		{String} _geometryType 엔티티 타입 이름
		 * @return 		{Object/Array} 객체 위치(타입별로 상이)
		 */
		getPosition: (_entity, _geometryType) => {

			if (_entity == null) 					return null;
			if (_entity[_geometryType] == null) 	return null;
			if (_entity[_geometryType].positions) {
				return _entity[_geometryType].positions._value;
			}
			if (_entity[_geometryType].position) {
				return _entity[_geometryType].position._value;
			}
			if (_entity[_geometryType].hierarchy) {
				return _entity[_geometryType].hierarchy._value;
			}
			if (_entity.position) {
				if (_entity.position._value) {
					return _entity.position._value;
				}
			}
		},

		/**
		 * @method      EntityModule.getPathWidth
		 * @description 현재 Path의 두께 값을 반환합니다.
		 * @param 		{Object} _primitive 반환하고자 하는 경로 객체
		 * @return 		{Number} 경로 라인 두께
		 */
		getPathWidth: (_primitive) => {

			if (!_primitive) return null;
			if (!_primitive.geometryInstances) return null;
			if (!_primitive.geometryInstances.geometry) return null;

			const width = _primitive.geometryInstances.geometry._width;
			if (width) {
				return width;
			} else {
				return null;
			}
		},

		/**
		 * @method  	EntityModule.setPosition
		 * @description 엔티티 위치를 설정합니다.
		 * @param 		{Object} _entity 위치를 설정할 엔티티 객체
		 * @param 		{String} _geometryType 엔티티 타입 이름
		 * @param 		{Object/Array} 객체 위치(타입별로 상이)
		 * @return 		{Boolean} 설정 성공 여부
		 */
		setPosition: (_entity, _geometryType, _position) => {

			if (_entity == null) return false;

			if (_entity[_geometryType] == null) return false;

			switch (_geometryType) {
			case "polyline":
				_entity[_geometryType].positions = _position;
				break;
			case "polygon":
				_entity[_geometryType].hierarchy = _position;
				break;
			case "label":
				_entity.position = _position;
				break;
			case "model":
				_entity.position = _position;
				break;
			case "point":
				_entity.position = _position;
				break;
			default:
				return false;
			}

			return true;
		},

		/**
		 * @method  	EntityModule.setCallbackPosition
		 * @description 엔티티의 위치 변경 시 지정 콜백 함수가 실행되도록 설정합니다.
		 * @param 		{Object} 	_entity 위치를 설정할 엔티티 객체
		 * @param 		{String} 	_geometryType 엔티티 타입 이름
		 * @param 		{Function}	_callBack 호출 할 콜백 함수
		 * @return 		{Boolean} 설정 성공 여부
		 */
		setCallbackPosition: (_entity, _geometryType, _callBack) => {
			if (_entity == null) return false;
			if (_entity[_geometryType] == null) return false;

			const callbackPosition = new Cesium.CallbackProperty(_callBack, false);

			switch (_geometryType) {
			case "polyline":
				_entity[_geometryType].positions = callbackPosition;
				break;
			case "polygon":
				_entity[_geometryType].hierarchy = callbackPosition;
				break;
			case "point":
				_entity.position = callbackPosition;
				break;
			default:
				return false;
			}

			return true;
		},

		/**
		 * @method  	EntityModule.setPolylineStyle
		 * @description polyline의 스타일을 설정합니다.
		 * @param 		{Object} 	_entity 스타일을 설정할 polyline 객체
		 * @param 		{String} 	_styleType 설정할 스타일 타입 이름(Dash/Outline/Glow)
		 * @param 		{Object}	_options 스타일 설정 파라미터 객체
		 * @return 		{Boolean} 	설정 성공 여부
		 */
		setPolylineStyle: (_entity, _styleType, _options) => {

			if (_entity == null) return false;
			if (_entity.polyline == null) return false;

			switch (_styleType) {

			case "Dash":
				_entity.polyline.material = new Cesium.PolylineDashMaterialProperty(_options);
				break;
			case "Outline":
				_entity.polyline.material = new Cesium.PolylineOutlineMaterialProperty(_options);
				break;
			case "Glow":
				_entity.polyline.material = new Cesium.PolylineGlowMaterialProperty(_options);
        break;
			default:
				return;
			}
		},

		/**
		 * @method      EntityModule.setPolylineWidth
		 * @description 라인 엔티티의 두께를 재설정합니다.
		 * @param 		{Object} _entity 두께를 설정하고자 하는 엔티티
		 * @param 		{Number} _width 설정하고자 하는 두께 값
		 */
		setPolylineWidth: (_entity, _width) => {

			if (_entity == null || _width < 1) {
				return;
			}

			if (!_entity.polyline) {
				return;
			}

			_entity.polyline.width = _width;
		},

		/**
		 * @method  	EntityModule.setLabelText
		 * @description 라벨 객체의 텍스트를 설정합니다.
		 * @param 		{Object} 	_entity 텍스트를 설정할 label 객체
		 * @param 		{String} 	_text 텍스트 내용
		 * @param 		{Object}	_options 스타일 설정 파라미터 객체
		 * @return 		{Boolean} 	설정 성공 여부
		 */
		setLabelText: (_entity, _text) => {

			if (_entity == null) return false;
			if (_entity.label == null) return false;

			_entity.label.text = _text;

			return true;
		},

		/**
		 * @method      EntityModule.remove
		 * @description 지정한 엔티티를 삭제합니다.
     * @param     {Object} _viewer Cesium Viewer
		 * @param 		{Object} _entity 삭제하고자 하는 엔티티
		 */
		remove: (_viewer, _entity) => {
			_viewer.entities.remove(_entity);
		},

		/**
		 * @method      EntityModule.removePrimitive
		 * @description 지정한 Primitive 객체를 삭제합니다.
     * @param     {Object} _viewer Cesium Viewer
		 * @param 		{Object} _primitive 삭제하고자 하는 Primitive
		 */
		removePrimitive: (_viewer, _primitive) => {

			if (!_primitive) {
				return;
			}

			_viewer.scene.primitives.remove(_primitive);
		},

		/**
		 * @method      EntityModule.isTerrainDrawable
		 * @description 지형 위에 그리기(RTT) 기능 지원 여부를 반환합니다.
		 * @param     {Object} _viewer Cesium Viewer
		 * @return 		{Boolean} 	지형 위에 그리기(RTT) 기능 지원 여부
		 */
		isTerrainDrawable: (_viewer) => {
			
			if (!Cesium.Entity.supportsPolylinesOnTerrain(_viewer.scene)) {
				return false;
			}
			
			return true;
		}
};

export default EntityModule;