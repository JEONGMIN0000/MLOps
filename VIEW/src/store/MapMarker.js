import * as Cesium from "cesium";

import EntityModule from "@/modules/EntityModule";

import RfobsInfoList from "@/assets/data/rfobs.json";
import RfobsCoordList from "@/assets/data/rfobs_coord.json";
import WlobsInfoList from "@/assets/data/wlobs.json";
import WlobsCoordList from "@/assets/data/wlobs_coord.json";

const MapMarker = {
  namespaced: true,
  state: {
    obsRainMarker01: [],        // 강우관측소 - 환경부
    obsRainMarker02: [],        // 강우관측소 - 한국수자원공사
    obsRainMarker03: [],        // 강우관측소 - 한국농어촌공사
    obsRainMarker04: [],        // 강우관측소 - 기상청
    obsRainMarker05: [],        // 강우관측소 - 한국수력원자력

    obsWaterLevelMarker01: [],  // 수위관측소 - 환경부
    obsWaterLevelMarker02: [],  // 수위관측소 - 한국수자원공사
    obsWaterLevelMarker03: [],  // 수위관측소 - 한국농어촌공사
    obsWaterLevelMarker04: [],  // 수위관측소 - 한국수력원자력
  },
  getters: {
  },
  mutations: {
    getRainMarkers: (state, _viewer) => {
      RfobsInfoList.map( (item, index) => {
        RfobsCoordList.map( (coordItem) => {

          if (item.obscd === coordItem.obscd) {
            // 위,경도 파싱
            let rfobsLon = coordItem.lon;
            let rfobsLat = coordItem.lat;
            if (coordItem.lon.indexOf("-") > -1) {
              rfobsLon = coordItem.lon.trim().split("-")
              rfobsLon = `${rfobsLon[0]}.${rfobsLon[1]}${rfobsLon[2]}`;
              rfobsLat = coordItem.lat.trim().split("-")
              rfobsLat = `${rfobsLat[0]}.${rfobsLat[1]}${rfobsLat[2]}`;
            }

            const marker = EntityModule.addBillboard(
              _viewer,
              `rfobsMarker${index}`,
              Number(rfobsLon),
              Number(rfobsLat),
              15,
              "/images/map/b_rain.png",
              {
                width: 33,
                height: 33,
                heightReference : Cesium.HeightReference.CLAMP_TO_GROUND,
                disableDepthTestDistance : Number.POSITIVE_INFINITY,
                scaleByDistance : new Cesium.NearFarScalar(1e2, 1, 2.0e6, 0.0)
              }
            );
            marker.show = false;

            switch(item.mngorg) {
              case "환경부":
                marker.billboard.image = "/images/map/b_rain.png";
                state.obsRainMarker01.push(marker);
                break;
              case "한국수자원공사":
                marker.billboard.image = "/images/map/b_chip.png";
                state.obsRainMarker02.push(marker);
                break;
              case "한국농어촌공사":
                marker.billboard.image = "/images/map/b_dam.png";
                state.obsRainMarker03.push(marker);
                break;
              case "기상청":
                marker.billboard.image = "/images/map/b_jeyak.png";
                state.obsRainMarker04.push(marker);
                break;
              case "한국수력원자력":
                marker.billboard.image = "/images/map/b_cctv.png";
                state.obsRainMarker05.push(marker);
                break;
            }
          }
        });
      });
    },

    getWaterLevelMarkers: (state, _viewer) => {

      WlobsInfoList.map( (item, index) => {
        WlobsCoordList.map( (coordItem) => {
          if (item.obscd === coordItem.wlobscd) {
            let wlobsLon = coordItem.lon;
            if (wlobsLon && wlobsLon.indexOf("-") > -1) {
              wlobsLon = wlobsLon.split("-");
              wlobsLon = `${wlobsLon[0]}.${wlobsLon[1]}${wlobsLon[2]}`;
            }

            let wlobsLat = coordItem.lat;
            if (wlobsLat && wlobsLat.indexOf("-") > -1) {
              wlobsLat = wlobsLat.split("-");
              wlobsLat = `${wlobsLat[0]}.${wlobsLat[1]}${wlobsLat[2]}`;
            }

            const marker = EntityModule.addBillboard(
              _viewer,
              `wlobsMarker${index}`,
              Number(wlobsLon),
              Number(wlobsLat),
              15,
              "/images/map/b_wl.png",
              {
                width: 33,
                height: 33,
                heightReference : Cesium.HeightReference.CLAMP_TO_GROUND,
                disableDepthTestDistance : Number.POSITIVE_INFINITY,
                scaleByDistance : new Cesium.NearFarScalar(1e2, 1, 2.0e6, 0.0)
              }
            );
            marker.show = false;

            switch(item.mngorg) {
              case "환경부":
                marker.billboard.image = "/images/map/b_wl.png";
                state.obsWaterLevelMarker01.push(marker);
                break;
              case "한국수자원공사":
                marker.billboard.image = "/images/map/b_wl.png";
                state.obsWaterLevelMarker02.push(marker);
                break;
              case "한국농어촌공사":
                marker.billboard.image = "/images/map/b_wl.png";
                state.obsWaterLevelMarker03.push(marker);
                break;
              case "한국수력원자력":
                marker.billboard.image = "/images/map/b_wl.png";
                state.obsWaterLevelMarker04.push(marker);
                break;
            }
          }
        });
      });
    },

    toggleMarkers: (state, [type, mngorg]) => {
      switch(type) {
        case "rfobs":
          state[`obsRainMarker0${mngorg}`].map( (item) => {
            item.show = !item.show;
          });
          break;
        case "wlobs":
          state[`obsWaterLevelMarker0${mngorg}`].map( (item) => {
            item.show = !item.show;
          });
          break;
      }
    }
  },
  actions: {
    initMarkers: ({ commit }, _viewer) => {
      commit("getRainMarkers", _viewer);
      commit("getWaterLevelMarkers", _viewer);
    },

    toggleMarkers: ({ commit }, [type, mngorg]) => {
      commit("toggleMarkers", [type, mngorg]);
    }
  }
}

export default MapMarker;