import * as Cesium from "cesium";

const ImageryProviders = {
    satelite: new Cesium.WebMapTileServiceImageryProvider({
		url : "http://api.vworld.kr/req/wmts/1.0.0/C606D544-4963-3C85-8203-44BB4790084F/Satellite/{TileMatrix}/{TileRow}/{TileCol}.jpeg",
		layer : "Satellite",
		style : "default",
		format : "image/jpeg",
		tileMatrixSetID : "default028mm",
		maximumLevel: 19
	}),
    vworld: new Cesium.WebMapTileServiceImageryProvider({
        url : "http://api.vworld.kr/req/wmts/1.0.0/C8E5E5B7-518B-368D-9772-244785CDE6BD/Satellite/{TileMatrix}/{TileRow}/{TileCol}.jpeg",
        layer : "Satellite",
        style : "default",
        format : "image/jpeg",
        tileMatrixSetID : "default028mm",
        maximumLevel: 19
    }),
    wms_vworld: new Cesium.WebMapTileServiceImageryProvider({
        url : "http://api.vworld.kr/req/wmts/1.0.0/C8E5E5B7-518B-368D-9772-244785CDE6BD/Satellite/{TileMatrix}/{TileRow}/{TileCol}.jpeg",
        layer : "Satellite",
        style : "default",
        format : "image/jpeg",
        tileMatrixSetID : "default028mm",
        maximumLevel: 19
    })
};

export default ImageryProviders;