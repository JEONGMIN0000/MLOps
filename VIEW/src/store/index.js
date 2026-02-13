import { createStore } from "vuex";
import MapMLOps from "./MapMLOps";
import MapModel from "./MapModel";
import MapDataset from "./MapDataset";
import MapOBS from "./MapOBS";
import MapMetric from "./MapMetric";

import MapCamera from "./MapCamera"
import MapEntity from "./MapEntity"
import MapMarker from "./MapMarker"
import MapMeasure from "./MapMeasure"
import MapViewer from "./MapViewer"

export default createStore({
  state: {},
  getters: {},
  mutations: {},
  actions: {},
  modules: {
    MapMLOps : MapMLOps,
    // MapModel : MapModel,
    // MapDataset : MapDataset,
    // MapOBS : MapOBS,
    // MapMetric : MapMetric,

    
    // MapCamera: MapCamera,
    // MapEntity: MapEntity,
    // MapMarker: MapMarker,
    // MapMeasure: MapMeasure,
    // MapViewer: MapViewer,
  },
});
