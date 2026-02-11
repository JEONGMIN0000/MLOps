const AnimationType = {
  /**
   * Entity 사용
   * Entity - Polygon 사용
   * 일괄등록 후 show 속성 조작
   */
  ENTITY_POLYGON: 1000,

  /**
   * GroundPrimitive 사용
   * RectangleGeometry 사용
   * Image 주소만 변경
   */
  PRIMITIVE_GROUND_RECTANGLE_IMAGE: 1001,
};
// 값 변경 안되게 설정
Object.freeze(AnimationType);

export default AnimationType;