import * as Cesium from "cesium";

const Tilesets = {
  floodInCityTileSet: new Cesium.Cesium3DTileset({
    url : "https://smap1.eseoul.go.kr:5432/tile.sqlite/cesium.building.2020/0/0/0.tileset",
    maximumScreenSpaceError : 32,                         // Default 16. 세분화 수준 향상 값 : 작을수록 디테일함
    maximumMemoryUsage : 2048,                            // Default 512. 최대 메모리 사용량
    baseScreenSpaceError : 50,                           // Default 1024. skipLevelOfDetail이 true 일 때, 디테일 수준을 건너 뛰기 전에 도달해야하는 화면 공간 오류
    skipScreenSpaceErrorFactor : 16,
    skipLevelOfDetail : true,
    skipLevels : 1,                                       // Default 1. skipLevelOfDetail이 true 인 경우 타일을로드 할 때 건너 뛸 최소 레벨 수를 정의하는 상수. 
                                                          // 0이면 아무 레벨도 건너 뜀. 로드 할 타일을 결정하기 위해 skipScreenSpaceErrorFactor와 함께 사용.
    immediatelyLoadDesiredLevelOfDetail : true,           // Default false. skipLevelOfDetail이 true이면 최대 화면 공간 오류를 충족시키는 타일 만 다운로드.
                                                          // 건너 뛰는 요인은 무시되고 원하는 타일 만로드.
    loadSiblings : false,
    cullWithChildrenBounds : true
  })
};

export default Tilesets;