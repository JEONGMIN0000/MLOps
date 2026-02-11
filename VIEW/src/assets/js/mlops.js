import axios from "axios";

//const url_base = "http://localhost:8002" //서버 메인 url
const url_base = "http://127.0.0.1:8002" //서버 메인 url
// const url_base = "http://127.0.0.1:8003" //서버 메인 url

function getCodeError(e){
    return {
        code : "fail",
        data : e
    }
}

function getCodeSuccess(data){
    return {
        code : "success",
        data : data
    }
}
export async function getAxios(endpoint, params) { 
    let url = url_base + endpoint
    
    let result = (await axios
        .get(url, {
            params: params,
        }).catch((e) => {             
            return getCodeError(e)
        }))
    
    const res = result.data
    if( res.code == 'success'){
        return getCodeSuccess(res.data)
    }else{
        return getCodeError(res.data)
    }
}


export async function postAxios(endpoint, data){
    let url = url_base + endpoint

    let result = (await axios
        .post(url, data).catch((e) => {             
            return getCodeError(e)
        }))    
    const res = result.data

    if( res.code == 'success'){
        return getCodeSuccess(res.data)
    }else{
        return getCodeError(res.data)
    }
}

export async function deleteAxios(endpoint, data){
    let url = url_base + endpoint

    let result = (await axios
        .delete(url, data).catch((e) => {             
            return getCodeError(e)
        }))    
    const res = result.data
    
    if( res.code == 'success'){
        return getCodeSuccess(res.data)
    }else{
        return getCodeError(res.data)
    }
}

export async function putAxios(endpoint, data){
    let url = url_base + endpoint

    let result = (await axios
        .put(url, data).catch((e) => {             
            return getCodeError(e)
        }))    
    const res = result.data
    
    if( res.code == 'success'){
        return getCodeSuccess(res.data)
    }else{
        return getCodeError(res.data)
    }
}

export function getModelInfoList(model_list){
    let model_list_apply = []

    for( let i = 0; i< model_list.length; i++) {
        const param = JSON.parse(model_list[i].json_param)//파라미터 json객체화
        //const layer = JSON.parse(model_list[i].json_layer)//파라미터 json객체화
        const train_ratio = JSON.parse(model_list[i].train_ratio)
        
        // 모델 정보 생성
        let model_item = {
            chk : false,
            title : model_list[i].title_model,
            desc_model : model_list[i].desc_model,
            train_type :  model_list[i].train_type,
            dir_script : model_list[i].dir_script == null ? '' : model_list[i].dir_script,
            isSettingOK : false,
            train_ratio : train_ratio == null ? [7,2,1] : train_ratio ,
            loss_best : param.loss_func == null ? '-' : param.loss_func,
            optimizer_best :param.optimizer == null ? '-' : param.optimizer,
            learning_rate_best :  param.learning_rate == null ? '-' : param.learning_rate,
            r2: model_list[i].r2 == null ? '-' : model_list[i].r2,
            mse : model_list[i].mse == null ? '-' : model_list[i].mse,
            mae : model_list[i].mae == null ? '-' : model_list[i].mae,
            rmse: model_list[i].rmse == null ? '-' : model_list[i].rmse,
            working_status : model_list[i].status_train,
            param_model : param,
            //layer : layer,
            dir_log :  model_list[i].dir_log == null ? '-' : model_list[i].dir_log,
            dir_err_log :  model_list[i].dir_err_log == null ? '-' : model_list[i].dir_err_log,
            dir_metric :  model_list[i].dir_metric == null ? '-' : model_list[i].dir_metric,
            dir_model_output :  model_list[i].dir_model_output == null ? '-' : model_list[i].dir_model_output,
            //dir_kfold :  model_list[i].dir_kfold == null ? '-' : model_list[i].dir_kfold,
            model_info : {
                idx_model : model_list[i].idx_model,
                idx_dataset :  model_list[i].idx_dataset,
                dir_dataset : model_list[i].dir_dataset,
                id_user : model_list[i].id_user,
                train_ratio : train_ratio == null ? [7,2,1] : train_ratio ,
                train_x : model_list[i].train_x == null ? [] :  model_list[i].train_x,
                train_y : model_list[i].train_y == null ? [] :  model_list[i].train_y,
            },
            train_result : {
            dir_weight:  model_list[i].dir_train_result == null ? [] :  model_list[i].dir_train_result,
            predict : {},
            train : {}
            }
            
        }
        model_list_apply.push(model_item)
        }
    return model_list_apply
}

export function calculateSum(arr) {
    let sum = 0;
    for (let i = 0; i < 3; i++) {
        let num = parseFloat(arr[i]);
        if (isNaN(num)) {
            return 'type_err';
        }
        sum += num;
    }
    if (sum === 10) {
        return 'success';
    } else if (sum > 10) {
        return 'over';
    } else {
        return 'less';
    }
  }