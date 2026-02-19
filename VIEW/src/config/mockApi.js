/**
 * mode=test 일 때 getAxios/postAxios 대신 사용할 기본 응답 payload.
 * key: method + endpoint (GET /datasets/list, GET /datasets/details/1, ...)
 * 동적 path는 startsWith 또는 정규식으로 매칭.
 */
import dayjs from "dayjs";

const DEFAULT_DATASET_LIST = [
  { id: 1, name: "데이터셋 1" },
  { id: 2, name: "example_project" },
];

const DEFAULT_DATASET_DETAIL = {
  id: 1,
  dataset_name: "example_project",
  obs: {
    rf: ["10184100", "10184180", "10164020"],
    wl: ["1018650", "1018655"],
  },
  obs_map: {
    "10184100": "서울시(대곡교)",
    "1018650": "성남시(궁내교)",
    "1018655": "서울시(대곡교)",
  },
  io: {
    inputs: ["10184100", "10184180", "10164020"],
    targets: ["1018650"],
  },
  split: { train: 0.7, val: 0.15, test: 0.15 },
  dataset_files: {
    train: ["2014_001.csv", "2017_001.csv", "2022_002.csv"],
    validation: ["2022_003.csv", "2023_001.csv"],
    test: ["2024_001.csv"],
  },
};

const DEFAULT_TRAINS_START = { id: 99999 };

const DEFAULT_TRAINS_LOG = "학습 시작\nEpoch 1/500 loss=0.123\nEpoch 2/500 loss=0.098\n학습 완료";

const DEFAULT_TRAINS_STATUS = "running";

const DEFAULT_TRAINS_METRIC = { r2: 0.95, mse: 0.01, mae: 0.05, rmse: 0.1 };

const DEFAULT_TRAINS_TEST = [
  {
    metrics: { r2: 0.99, mse: 0.01, mae: 0.01, rmse: 0.1 },
    seriesData: {
      time: Array.from({ length: 50 }, (_, i) => new Date(Date.now() + i * 60000).toISOString()),
      prediction: Array.from({ length: 50 }, () => 10 + Math.random() * 2),
      actual: Array.from({ length: 50 }, () => 10 + Math.random() * 2),
    },
  },
];

const DEFAULT_TRAINS_STOP = "학습 중단 성공";

/**
 * GET 요청 mock payload 반환. 없으면 undefined (실제 axios 호출로 fallback).
 * @param {string} endpoint - e.g. "/datasets/list", "/datasets/details/1"
 * @returns {any|undefined}
 */
export function getMockGetResponse(endpoint) {
  if (endpoint === "/datasets/list") return DEFAULT_DATASET_LIST;
  if (endpoint.startsWith("/datasets/details/")) return DEFAULT_DATASET_DETAIL;
  if (endpoint.startsWith("/trains/log/")){
    const logs = [];
    for (let i = 0; i < 10; i++) {
      const now = dayjs().add(i, "second").toISOString();
      logs.push(`[${now}] Epoch ${i + 1}/500 loss=0.${Math.floor(Math.random() * 100)}`);
    }

    return logs;
  }
  if (endpoint.startsWith("/trains/status/")) return DEFAULT_TRAINS_STATUS;
  if (endpoint.startsWith("/trains/metric/")) return DEFAULT_TRAINS_METRIC;
  if (endpoint.startsWith("/trains/test/")) return DEFAULT_TRAINS_TEST;
  return undefined;
}

/**
 * POST 요청 mock payload 반환.
 * @param {string} endpoint - e.g. "/trains/start"
 * @param {object} body - 요청 body (필요 시 분기)
 * @returns {any|undefined}
 */
export function getMockPostResponse(endpoint, _body) {
  if (endpoint === "/trains/start") return DEFAULT_TRAINS_START;
  if (endpoint.startsWith("/trains/stop/")) return DEFAULT_TRAINS_STOP;
  return undefined;
}
