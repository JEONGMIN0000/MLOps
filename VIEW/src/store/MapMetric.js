// import axios from 'axios'

const MapMetric = {
    namespaced: true,
    state: {
        selected_metric_chart : -1,
        trainning: -1,
        model_output : {
            y_pred : [],
            y_test : []
        },
        metric : {
            mae : [],
            // mse : [],
            mape : [],
            rmse:  [],
            r2 : [],
            loss : [],
            val_loss : []
        },
        simulation: -1,
        simul_result:{
            y_pred : [],
            y_test : [],
            mae : null,
            mse : null,
            rmse : null,
            r2 : null
        }
    },
    getters: {
    },
    mutations: {    
        initMetricData(state){
            state.selected_metric_chart = -1,
            state.trainning = -1,
            state.simulation = -1,
            state.model_output = {
                y_pred : [],
                y_test : []
            },
            state.metric = {
                mae : [],
                mse : [],
                rmse:  [],
                r2 : [],
                loss : [],
                val_loss : []
            },
            state.simul_result = {
                y_pred : [],
                y_test : [],
                mae : null,
                mse : null,
                rmse : null,
                r2 : null
            }
        },
        setModelOutput(state, value) {
            state.model_output.y_pred = JSON.parse(value)['y_pred']
            state.model_output.y_test = JSON.parse(value)['y_test']
        },
        setMetric(state, value) {            
            state.metric.mae = JSON.parse(value)['mae']
            // state.metric.mse = JSON.parse(value)['mse']
            state.metric.mape = JSON.parse(value)['mape']
            state.metric.rmse = JSON.parse(value)['rmse']
            state.metric.r2 = JSON.parse(value)['r2']
            state.metric.loss = JSON.parse(value)['loss']
            state.metric.val_loss = JSON.parse(value)['val_loss']
            state.trainning += 1
        },
        selectMetricChart(state, value) {            
            state.selected_metric_chart = value
        },
        setSimulResult(state, value){
            state.simul_result.y_pred = value['y_pred']
            state.simul_result.y_test = value['y_test']
            
            state.simul_result.mae = value['metric']['mae']
            state.simul_result.mse = value['metric']['mse']
            state.simul_result.rmse = value['metric']['rmse']
            state.simul_result.r2 = value['metric']['r2']
        },
        setSimulation(state, value){
            state.simulation = value
        }
    },
    actions: {
        initMetricData : ({commit}) => commit("initMetricData"),
        setModelOutput : ({commit}, value) => commit("setModelOutput", value),
        setMetric : ({commit}, value) => commit("setMetric", value),
        selectMetricChart : ({commit}, value) => commit("selectMetricChart", value),
        setSimulResult : ({commit}, value) => commit("setSimulResult", value),
        setSimulation : ({commit}, value) => commit("setSimulation", value),
    },

};
export default MapMetric;
  