// import axios from 'axios'

const MapModel = {
    namespaced: true,
    state: {
      selected_layer : -1,
      layer_list : [],
      model_layer_list : [],
      title_model : "",
      detail_model : "",
      epoch : 500,
      batch_size : 200,
      early_stop_patience : 13,
      loss_func : 'mse',
      optimizer : 'adam',
      learning_rate : '0.001',
      train_type : 0,
      sequence_length : 24,

    },
    getters: {
    },
    mutations: {      
      setLayer(state, value) {// 모델 설정 리스트에서 선택
        state.selected_layer = value
      },
      setLayerList(state, value) {// 모델 레이어 리스트 세팅
        state.layer_list = value
      },
      setLayerOption(state, value) {// 레이어 옵션 설정
        const selected_layer = state.selected_layer
        const key = value.key
        let val = value.val

        if(Number.isInteger(val)){
          val = parseInt(val)
        }

        state.layer_list[selected_layer].opt[key] = val+""
      },
      addModelLayer (state) {// 모델 레이어 쌓기
        var modelLayer_deepcopy = JSON.parse(JSON.stringify(state.layer_list[state.selected_layer]))
        state.model_layer_list.push(modelLayer_deepcopy)        
      },
      delModelLayer (state, idx) { //모델에 추가된 레이어 삭제
        state.model_layer_list.splice(idx, 1)
      },
      setModelLayer (state, value){ // 기존에 저장된 모델 템플릿 불러오기
        var modelLayer_deepcopy = JSON.parse(JSON.stringify(value))
        state.model_layer_list = modelLayer_deepcopy 

      },
      setTitleModel(state, value){
        state.title_model = value
      },
      setDetailModel(state, value){
        state.detail_model = value
      },
      setEpoch(state, value){
        state.epoch = value
      },
      setBatchSize(state, value){
        state.batch_size = value
      },
      setLossFunc(state, value){
        state.loss_func = value
      },
      setOptimizer(state, value){
        state.optimizer = value
      },
      setLearningRate(state, value){
        state.learning_rate = value
      },
      setEarlyStopPatience(state, value){
        state.early_stop_patience = value
      },
      setTrainType(state, value){
        state.train_type = value
      },
      setSequenceLength(state, value){
        state.sequence_length = value
      },
      initModelState(state){
        state.selected_layer = -1
        state.layer_list = []
        state.model_layer_list = []
        state.title_model = ""
        state.detail_model =""
        state.epoch = 500
        state.batch_size = 200
        state.early_stop_patience = 13
        state.loss_func = 'mse'
        state.optimizer = 'adam'        
        state.learning_rate = '0.001'
        state.train_type = 0
        state.sequence_length = 24
      }
    },
    actions: {
      setLayer : ({commit}, value) => commit("setLayer", value),
      setLayerList : ({commit}, value) => commit("setLayerList", value),
      setLayerOption :  ({commit}, value) => commit("setLayerOption", value),
      addModelLayer : ({commit}) => commit("addModelLayer"),
      delModelLayer : ({commit}, idx) => commit("delModelLayer", idx),
      setModelLayer : ({commit}, value) => commit("setModelLayer", value),

      setTitleModel : ({commit}, value) => commit("setTitleModel", value),
      setDetailModel : ({commit}, value) => commit("setDetailModel", value),
      setEpoch : ({commit}, value) => commit("setEpoch", value),
      setBatchSize : ({commit}, value) => commit("setBatchSize", value),
      setLossFunc : ({commit}, value) => commit("setLossFunc", value),
      setOptimizer : ({commit}, value) => commit("setOptimizer", value),
      setLearningRate : ({commit}, value) => commit("setLearningRate", value),
      setEarlyStopPatience : ({commit}, value) => commit("setEarlyStopPatience", value),
      setTrainType : ({commit}, value) => commit("setTrainType", value),
      setSequenceLength : ({commit}, value) => commit("setSequenceLength", value),
      
      initModelState: ({commit}) => commit("initModelState"),
    },
  };
  export default MapModel;
  