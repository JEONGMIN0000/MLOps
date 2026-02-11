import * as Cesium from 'cesium';

let Terrains = null;

if (process.env.NODE_ENV === "development") {
    // 개발 모드 (로컬)
    Terrains = {
        floodInCityTerrain: new Cesium.CesiumTerrainProvider({
            url : "http://192.168.0.103:8086/tilesets/tiles",
            requestVertexNormals : true
        }),
        floodWaveTerrain: new Cesium.CesiumTerrainProvider({
            url : "http://192.168.0.103:8085/tilesets/sumjin_dem",
            requestVertexNormals : true
        })
    };
} else {
    // 빌드 모드 (배포)
    Terrains = {
        floodInCityTerrain: new Cesium.CesiumTerrainProvider({
            url : "http://office.magpiesoft.co.kr:8996/tilesets/tiles",
            requestVertexNormals : true
        }),
        floodWaveTerrain: new Cesium.CesiumTerrainProvider({
            url : "http://office.magpiesoft.co.kr:8995/tilesets/sumjin_dem",
            requestVertexNormals : true
        })
    };
}



export default Terrains;