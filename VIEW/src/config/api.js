/**
 * mode=test 일 때 getAxios/postAxios만 mock으로 대체하고, 나머지는 mlops 그대로 사용.
 */
import * as mlops from "@/assets/js/mlops";
import { getMockGetResponse, getMockPostResponse } from "@/config/mockApi";

function getCodeSuccess(data) {
  return { code: "success", data };
}

export async function getAxios(endpoint, params) {
  if (import.meta.env.MODE === "test") {
    const mock = getMockGetResponse(endpoint);
    if (mock !== undefined) return getCodeSuccess(mock);
  }
  return mlops.getAxios(endpoint, params);
}

export async function postAxios(endpoint, data) {
  if (import.meta.env.MODE === "test") {
    const mock = getMockPostResponse(endpoint, data);
    if (mock !== undefined) return getCodeSuccess(mock);
  }
  return mlops.postAxios(endpoint, data);
}

export const deleteAxios = mlops.deleteAxios;
export const putAxios = mlops.putAxios;
export const getModelInfoList = mlops.getModelInfoList;
export const calculateSum = mlops.calculateSum;
