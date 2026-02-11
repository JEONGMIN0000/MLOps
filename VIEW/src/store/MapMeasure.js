import * as Cesium from "cesium";
import EntityModule from "@/modules/EntityModule";
import MeasureModule from "@/modules/MeasureModule";
import CoordinateModule from "@/modules/CoordinateModule";

const MapMeasure = {
  namespaced: true,
  state: {
    /* STATE */
		isOn: false,
		measureType: 0,

		/* STYLE */
		entityColor: new Cesium.Color(1.0, 1.0, 0.0, 1),

		/* MEASURE OUTPUT ENTITY(Distance) */
		inputDistanceLine: null,
		inputDistanceLinePositions: [],
		inputDistanceLinePositionsDis: [],
		inputDistanceLinePositionsCount: 0,
		inputDistanceLineReady: false,
		distanceLabels: [],

		/* MEASURE OUTPUT ENTITY(Area) */
		areaPolygon: null,
		areaPolygonReady: false,
		areaPolygonPositions: [],
		areaPolygonPositionsCount: 0,
		areaLabel: null,
		
    /* 높이측정 결과 표출 Entity */
		altitudeReady: false,
		altitudePositions: [],
    altitudeLabels: [],

		/* 거리측정 결과 표출 Entity */
		inputCrossLine: null,
		inputCrossLinePositions: [],
		inputCrossLinePositionsCount: 0,
		crossSectionCount: 10000,

		/* X, Y, Z 화면 표출 좌표 */
		longitude: "125.335",
		latitude: "125.335",
		altitude: "125.335",

		/* MEASURE 이벤트 핸들러 */
		measureEventHandler: null
  },
  getters: {
		getLongitude: (state) => (state.longitude),
		getLatitude: (state) => (state.latitude),
		getAltitude: (state) => (state.altitude),
  },
  mutations: {
		// 초기값 설정
    initMapMeasure: (state, _viewer) => {
			if (!EntityModule.isTerrainDrawable(_viewer)) {
					console.log('This browser does not support drawing on terrain.');
					return;
			}

			state.isOn = true;

			// 이벤트 핸들러 생성
			if (!state.measureEventHandler) {
				state.measureEventHandler = new Cesium.ScreenSpaceEventHandler(_viewer.canvas);
			}

      // Create Distance Measure Line
			state.inputDistanceLine = EntityModule.addPolyline(
				_viewer, 
				[], 
				state.entityColor, 
				3.0, 
				{ clampToGround : true }
			);
			EntityModule.setCallbackPosition(
				state.inputDistanceLine,
				"polyline",
				() => (state.inputDistanceLinePositions)
			);

			// Create Area Measure Polygon
			state.areaPolygon = EntityModule.addPolygon(
				_viewer,
				[],
				state.entityColor,
				{ clampToGround : true }
			);
			EntityModule.setCallbackPosition(
        state.areaPolygon,
        "polygon",
				() => (new Cesium.PolygonHierarchy(state.areaPolygonPositions))
      );

			state.inputCrossLine = EntityModule.addPolyline(
				_viewer,
				[],
				state.entityColor,
				3.0,
				{ clampToGround: true }
			);

			EntityModule.setCallbackPosition(
				state.inputCrossLine,
				"polyline",
				() => (state.inputCrossLinePositions)
			);
    },

		// 상태 초기화
		clearMapMeasure: (state, _viewer) => {
			const handler = _viewer.screenSpaceEventHandler;
			handler.setInputAction(function() {}, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
			
			EntityModule.remove(_viewer, state.areaLabel);
			
			state.areaLabel = null;
			
			let i = 0;

			for(i = 0; i < state.distanceLabels.length; i++) {
				EntityModule.remove(_viewer, state.distanceLabels[i]);
			}
			
			for(i = 0; i < state.altitudeLabels.length; i++) {
				EntityModule.remove(_viewer, state.altitudeLabels[i]);
			}
			
			state.distanceLabels = [];

			state.inputDistanceLinePositions = [];
			state.inputDistanceLinePositionsDis = [];
			state.areaPolygonPositions = [];
			state.altitudePositions = [];
			state.inputCrossLinePositions = [];

			state.altitudeReady = false;
			state.areaPolygonReady = false;
			state.inputDistanceLineReady = false;
		},

		// 종류 설정
		setMeasureType: (state, _type) => {
			state.measureType = _type;
		},

		// ToolBox 초기화
		toolClear: (state, [_viewer, _type]) => {
			let i = 0;

			switch(_type) {
				case 1:
					for (i = 0; i < state.altitudeLabels.length; i++) {
						EntityModule.remove(_viewer, state.altitudeLabels[i]);
					}

					state.altitudePositions = [];
					state.altitudeReady = false;
					break;
				case 2:
					state.areaPolygonPositions = [];
					state.areaPolygonReady = false;

					EntityModule.remove(_viewer, state.areaLabel);

					state.areaLabel = null;
					break;
				case 3:
					state.inputDistanceLinePositions = [];
					state.inputDistanceLinePositionsDis = [];
					state.inputDistanceLinePositionsCount = 0;
					state.inputDistanceLineReady = false;

					for(i = 0; i < state.distanceLabels.length; i++) {
						EntityModule.remove(_viewer, state.distanceLabels[i]);
					}
								
					state.distanceLabels = [];
					break;
				case 5:
					state.inputCrossLine = null;
					state.inputCrossLinePositions = [];
					state.inputCrossLinePositionsCount = 0;
					break;
			}
		},

		// 높이 측정
		measureAltitudeClick: (state, _inputPosition) => {
			const pos = Cesium.Cartographic.fromCartesian(_inputPosition);
			state.altitudePositions.push(_inputPosition);

			return pos;
		},

		// 높이 측정 라벨 추가
		setAltitudeLabel: (state, [_viewer, _position]) => {
			const pos = Cesium.Cartographic.fromCartesian(_position);
			const label = EntityModule.addLabel(
				_viewer,
				_position,
				pos.height.toFixed(2).toString()+ 'm',
				{
					show : true,
					showBackground : true,
					font : '16px sans-serif',
					horizontalOrigin : Cesium.HorizontalOrigin.CENTER,
					verticalOrigin : Cesium.VerticalOrigin.BOTTOM,
					disableDepthTestDistance : Number.POSITIVE_INFINITY
				}
			)

			state.altitudeLabels.push(label);
		},

		// 면적 측정 마우스 클릭
		measureAreaClick: (state, _inputPosition) => {
			// Input Area Polygon Position
			state.areaPolygonPositions.push(_inputPosition);
			state.areaPolygonPositionsCount++;
		},

		// 면적 측정 마우스 이동
		measureAreaMove: (state, [_viewer, _event]) => {
			// Get Click Position
			const position = CoordinateModule.getScreenToMap(_viewer, _event.startPosition.x, _event.startPosition.y);
			if (position) {
				const currentMovePoint = state.areaPolygonPositions[state.areaPolygonPositionsCount + 1];
				if (!currentMovePoint) {
					// 포인터 점 입력이 이루어지지 않았을 때는 새로 추가
					state.areaPolygonPositions.push(position);
				} else {
					// 이미 포인터 점이 입력되었을 때는 교체 
					state.areaPolygonPositions[state.areaPolygonPositionsCount + 1] = position;
				}
			}
		},

		// 면적 측정 라벨 추가
		setAreaLabel: (state, [_viewer, _position]) => {
			const text = MeasureModule.getArea(state.areaPolygonPositions).toFixed(2).toLocaleString() + '㎡';

			// Set Area Label
			if (state.areaLabel == null) {
				state.areaLabel = EntityModule.addLabel(
					_viewer,
					_position,
					text,
					{
						show : true,
						showBackground : true,
						font : '16px sans-serif',
						horizontalOrigin : Cesium.HorizontalOrigin.CENTER,
						verticalOrigin : Cesium.VerticalOrigin.BOTTOM,
						disableDepthTestDistance : Number.POSITIVE_INFINITY
					}
				);
			} else {
				EntityModule.setPosition(state.areaLabel, "label", _position);
				EntityModule.setLabelText(state.areaLabel, text);
			}
		},

		// 거리 측정 마우스 클릭
		measureDistanceClick: (state, _inputPosition) => {
			// Input Distance Line Position
			state.inputDistanceLinePositionsDis.push(_inputPosition);
			state.inputDistanceLinePositions.push(_inputPosition);
			state.inputDistanceLinePositionsCount++;
		},

		// 거리 측정 마우스 이동
		measureDistanceMove: (state, [_viewer, _event]) => {
			// Get Click Position
			const position = CoordinateModule.getScreenToMap(_viewer, _event.startPosition.x, _event.startPosition.y);

			if (position) {
				const currentMovePoint = state.inputDistanceLinePositions[state.inputDistanceLinePositionsCount + 1];
				if (!currentMovePoint) {
					// 포인터 점 입력이 이루어지지 않았을 때는 새로 추가
					state.inputDistanceLinePositions.push(position);
				} else {
					// 이미 포인터 점이 입력되었을 때는 교체 
					state.inputDistanceLinePositions[state.inputDistanceLinePositionsCount + 1] = position;
				}
			}
		},

		// 거리 측정 라벨 추가
		createDistanceLabel: (state, [_viewer, _position]) => {
			// Add Distance Label
			const nPositions = state.inputDistanceLinePositionsDis.length;

			let distanceValue = 0;

			if (nPositions > 1) {
				const prevPosition = state.inputDistanceLinePositionsDis[nPositions - 2];
				distanceValue = MeasureModule.getDistance(_position, prevPosition);
			}

			// Convert Coordinate (Cartesian->Lon/Lat/Alt)
			const LLA = CoordinateModule.convertCartesianToLLA(_position);

			let labelText = (LLA.longitude).toFixed(5) + '(deg)\n'
			labelText += (LLA.latitude).toFixed(5) + '(deg)\n'
			labelText += (distanceValue).toFixed(2) + '(m)';

			var label = EntityModule.addLabel(
				_viewer,
				_position,
				labelText,
				{
					show : true,
					showBackground : true,
					font : '16px sans-serif',
					horizontalOrigin : Cesium.HorizontalOrigin.RIGHT,
					verticalOrigin : Cesium.VerticalOrigin.BOTTOM,
					text : labelText,
					disableDepthTestDistance : Number.POSITIVE_INFINITY
				}
			);

			state.distanceLabels.push(label);
		},

		// 단면도 측정
		// this 사용을 위해 화살표 문법 사용하지 않음
		measureCrossClick (state, _inputPosition) {
			if (state.inputCrossLinePositionsCount == 0) {

				// 시작점이 아직 입력되지 않았을 경우
				state.inputCrossLinePositions.push(_inputPosition);
				state.inputCrossLinePositionsCount++;

			} else {

				// 한 점이 미리 입력되어 있는 경우 지형 cross 결과 반환 후 초기화
				// 시작점과 끝점을 분절하는 좌표 리스트 반환
				const crossPositions = MeasureModule.getCrossPositions(state.inputCrossLinePositions[0], _inputPosition, state.CROSS_SECTION_COUNT);

				// 좌표 리스트의 고도 반환
				const promise = Cesium.sampleTerrainMostDetailed(Cesium.createWorldTerrain(), crossPositions);
				Promise.resolve(promise).then((updatedPositions) => {
					if (updatedPositions == 0) {
						return;
					}

					// DEM 결과 데이터 파싱
					const result = [];
					const startPoint = Cesium.Cartographic.toCartesian(updatedPositions[0]);
					let currentPoint = null;

					for (let i = 0; i < updatedPositions.length; i++) {
						currentPoint = Cesium.Cartographic.toCartesian(updatedPositions[i]);

						// 결과 데이터 저장
						result.push([
							MeasureModule.getDistance(startPoint, currentPoint),
							updatedPositions[i].height
						]);
					}

					this._mutations["MapChart/setMeasureSectionChartData"][0](result);

					// MapModal Store 사용
					this._actions["MapModal/openMeasureSectionModal"][0]();
				});

				state.inputCrossLinePositions = [];
				state.inputCrossLinePositionsCount = 0;
			}
		},

		/**
		 * @description 좌표를 우측 하단에 표시한다. (좌표 파라미터 없을시 화면 중앙)
		 * @param {Object} _viewer Cesium Viewer
		 * @param {Object} _position 좌표 { longitude, latitude, altitude } (Optional)
		 */
		setViewCoordinate: (state, [_viewer, _position]) => {

			if (!_position) {
				const windowPosition = new Cesium.Cartesian2(_viewer.container.clientWidth / 2, _viewer.container.clientHeight / 2);
				let position = _viewer.scene.pickPosition(windowPosition);
				position = CoordinateModule.convertCartesianToLLA(position);
		
				state.longitude = position.longitude.toFixed(6) + "˚";
				state.latitude = position.latitude.toFixed(6) + "˚";
				state.altitude = position.altitude.toFixed(2)+"m";
			} else {
				state.longitude = _position.longitude.toFixed(6) + "˚";
				state.latitude = _position.latitude.toFixed(6) + "˚";
				state.altitude = _position.altitude.toFixed(2)+"m";
			}
		}
  },
  actions: {
		initMapMeasure: ({ state, commit }, viewer) => {
			commit("initMapMeasure", viewer);

			// 이벤트 등록
			const handler = state.measureEventHandler;

			// 왼쪽 클릭 이벤트 등록
			handler.setInputAction((event) => {
				if (!state.isOn) return;

				// 클릭한 곳의 위치값 우측 하단 좌표 표출
				const position = viewer.scene.pickPosition(new Cesium.Cartesian2(event.position.x, event.position.y));
				if (!position) {
					return;
				} else {
					const llaPosition = CoordinateModule.convertCartesianToLLA(position);

					//console.log(CoordinateModule.convertCartesianToLLA(-3043216.0111203077, 4052715.5286823506, 3861491.8839762295));

					state.longitude = llaPosition.longitude.toFixed(6) + "˚";
					state.latitude = llaPosition.latitude.toFixed(6) + "˚";
					state.altitude = llaPosition.altitude.toFixed(2)+"m";
					
					//searchPointData(position);
				}

				switch (state.measureType) {
					case 1:	// 표고
						state.altitudeReady = true;
						commit("measureAltitudeClick", position);
						commit("setAltitudeLabel", [viewer, position]);
						break;
					case 2:	// 면적
						state.areaPolygonReady = true;
						commit("measureAreaClick", position);
						commit("setAreaLabel", [viewer, position]);
						break;
					case 3:	// 길이
						state.inputDistanceLineReady = true;
						commit("measureDistanceClick", position);
						commit("createDistanceLabel", [viewer, position]);
						break;
					case 4:
						break;
					case 5:	// 단면도
						commit("measureCrossClick", position);
						break;
				}

			}, Cesium.ScreenSpaceEventType.LEFT_CLICK);

			// 마우스 오른쪽 클릭
			handler.setInputAction(() => {
				if (state.areaPolygonReady) {
					state.areaPolygonReady = false;
					state.areaPolygonPositions.pop();
				}
				if (state.inputDistanceLineReady) {
					state.inputDistanceLineReady = false;
					state.inputDistanceLinePositions.pop();
				}
			}, Cesium.ScreenSpaceEventType.RIGHT_CLICK);

			// 마우스 움직임
			handler.setInputAction((event) => {
				if (state.areaPolygonReady) commit("measureAreaMove", [viewer, event]);
				if (state.inputDistanceLineReady) commit("measureDistanceMove", [viewer, event]);
			}, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
		}
  }
}

export default MapMeasure;