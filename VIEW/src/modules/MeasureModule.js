import * as Cesium from "cesium";
import CoordinateModule from "./CoordinateModule";

const MeasureModule = {

  /**
		 * @method      MeasureModule.getDistance
		 * @description 입력한 좌표 라인의 구간 별 길이를 반환합니다.
		 * @param 		{Object} _from 거리 계산 시작 위치
		 * @param 		{Object} _to 거리 계산 종료 위치
		 * @return 		{Number} 계산 거리
		 */
  getDistance: (_from, _to) => {
    return Cesium.Cartesian3.distance(_to, _from);
  },

  /**
   * @method      MeasureModule.getDistanceLLA
   * @description 입력한 좌표 라인의 구간 별 길이를 반환합니다.
   * @param 		{Object} _fromLon 거리 계산 시작 경도(degree)
   * @param 		{Object} _fromLat 거리 계산 종료 위도(degree)
   * @param 		{Object} _fromAlt 거리 계산 종료 고도(meter)
   * @param 		{Object} _toLon 거리 계산 종료 경도(degree)
   * @param 		{Object} _toLat 거리 계산 종료 위도(degree)
   * @param 		{Object} _toAlt 거리 계산 종료 고도(meter)
   * @return 		{Number} 계산 거리
   */
  getDistanceLLA: (_fromLon, _fromLat, _fromAlt, _toLon, _toLat, _toAlt) => {

    const from = new Cesium.Cartesian3.fromDegrees(_fromLon, _fromLat, _fromAlt);
    const to = new Cesium.Cartesian3.fromDegrees(_toLon, _toLat, _toAlt);

    return Cesium.Cartesian3.distance(to, from);
  },

  /**
   * @method      MeasureModule.getArea
   * @description 입력한 좌표 영역의 넓이를 반환합니다.
   * @param 		{Array} _positons 넓이를 구할 영역 좌표 리스트
   * @return 		{Number} 영역 넓이 (제곱미터)
   */
  getArea: (_positions) => {

    const indices = Cesium.PolygonPipeline.triangulate(_positions, []);

    let vector1, vector2, vector3;
    let vectorC, vectorD;
    let areaVector;

    let area = 0;
    for (let i = 0; i < indices.length; i += 3) {

          vector1 = _positions[indices[i]];
          vector2 = _positions[indices[i+1]];
          vector3 = _positions[indices[i+2]];

          vectorC = Cesium.Cartesian3.subtract(vector2, vector1, new Cesium.Cartesian3());
          vectorD = Cesium.Cartesian3.subtract(vector3, vector1, new Cesium.Cartesian3());

          areaVector = Cesium.Cartesian3.cross(vectorC, vectorD, new Cesium.Cartesian3());

          area += Cesium.Cartesian3.magnitude(areaVector)/2.0;
      }

      return area;
  },

  /**
   * @method      MeasureModule.getGradient
   * @description 입력한 좌표 구간의 경사도를 반환합니다.
   * @param 		{Object} _from 경사도 계산 시작 좌표
   * @param 		{Object} _to 경사도 계산 끝 좌표
   * @return 		{Number} 계산 된 경사도 값
   */
  getGradient: (_from, _to) => {

    const subHeight = Cesium.Cartesian3.magnitude(_to) - Cesium.Cartesian3.magnitude(_from);

      const normalTo = new Cesium.Cartesian3();
      Cesium.Cartesian3.normalize(_to, normalTo);
      Cesium.Cartesian3.multiplyByScalar(normalTo, subHeight, normalTo);

      const toSameAlt = new Cesium.Cartesian3();
      Cesium.Cartesian3.subtract(_to, normalTo, toSameAlt);

      const fromToNextSameAlt = new Cesium.Cartesian3();
      Cesium.Cartesian3.subtract(toSameAlt, _from, fromToNextSameAlt);

      // Center로부터 Next 방향 벡터 (삼각형 빗면 벡터)
      const centerToNext = new Cesium.Cartesian3();
      Cesium.Cartesian3.subtract(_to, _from, centerToNext);

      // 빗면 벡터와 바닥 수평 벡터 간 각도 계산
      return Cesium.Cartesian3.angleBetween(fromToNextSameAlt, centerToNext) * Cesium.Math.DEGREES_PER_RADIAN;
  },

  /**
   * @method      MeasureModule.getCurvature
   * @description 입력한 좌표 구간의 곡률을 반환합니다.
   * @param 		{Object} _prev 곡률 계산 구간 첫번째 좌표
   * @param 		{Object} _center 곡률 계산 구간 두번째 좌표
   * @param 		{Object} _next 곡률 계산 구간 세번째 좌표
   * @return 		{Number} 계산 된 곡률 값
   */
  getCurvature: (_prev, _center, _next) => {

    // Coord Translate(Cartesian->TM)
    const prevTM = CoordinateModule.convertCartesianToTM(_prev.x, _prev.y, _prev.z),
      centerTM = CoordinateModule.convertCartesianToTM(_center.x, _center.y, _center.z),
      nextTM = CoordinateModule.convertCartesianToTM(_next.x, _next.y, _next.z)
      ;

      // 곡률 계산 실행
      const A1 = (2.0*prevTM.x) - (2.0*centerTM.x),
          B1 = (2.0*prevTM.y) - (2.0*centerTM.y),
          C1 = ((prevTM.x*prevTM.x)-(centerTM.x*centerTM.x)) + ((prevTM.y*prevTM.y)-(centerTM.y*centerTM.y)),
          A2 = (2.0*prevTM.x) - (2.0*nextTM.x),
          B2 = (2.0*prevTM.y) - (2.0*nextTM.y),
          C2 = ((prevTM.x*prevTM.x)-(nextTM.x*nextTM.x))+((prevTM.y*prevTM.y)-(nextTM.y*nextTM.y))
          ;

      const	x = (C1*(B1*A2-B2*A1)-B1*(C1*A2-C2*A1))/(A1*(B1*A2-B2*A1)),
        y = (C1*A2-C2*A1)/(B1*A2-B2*A1)
          ;

      let	Xnow = prevTM.x, Ynow = prevTM.y;

      Xnow -= x;
      Ynow -= y;

      return 1.0/Math.sqrt((Xnow*Xnow)+(Ynow*Ynow));
  },

  /**
   * @method      MeasureModule.getCrossPositions
   * @description 입력한 좌표 구간의 단면 좌표를 반환합니다.
   * @param       {*} _startPosition 
   * @param       {*} _endPosition 
   * @param       {*} _divideCount 
   * @returns     입력한 좌표 구간의 단면 좌표
   */
  getCrossPositions: (_startPosition, _endPosition, _divideCount) => {

    // 처음 점과 끝 점 간 방향벡터 계산
    const direction = new Cesium.Cartesian3(0, 0, 0);
    Cesium.Cartesian3.subtract(_endPosition, _startPosition, direction);
    Cesium.Cartesian3.normalize(direction, direction);
  
    // 처음 점과 끝 점 간 거리 계산
    const distance = MeasureModule.getDistance(_startPosition, _endPosition);
  
    // 간격 분할 수에 따라 한 번에 이동할 고도 측정점 벡터 계산
    const oneMovePointDistance = distance / _divideCount;
  
    // 이동 벡터 계산
    const move = new Cesium.Cartesian3(0, 0, 0);
    Cesium.Cartesian3.multiplyByScalar(direction, oneMovePointDistance, move);
  
    // 결과 반환 객체 배열
    const result = [Cesium.Cartographic.fromCartesian(_startPosition)];
  
    let currentPoint = _startPosition;
    let inputPoint = null;
    for (let i = 0; i < _divideCount - 1; i++) {
  
      // 다음 이동벡터만큼 이동 후 좌표 저장
      inputPoint = new Cesium.Cartesian3(0.0, 0.0, 0.0);
      Cesium.Cartesian3.add(currentPoint, move, inputPoint);
  
      result.push(Cesium.Cartographic.fromCartesian(inputPoint));
  
      currentPoint = inputPoint;
    }
  
    return result;
  }
};

export default MeasureModule;