import os

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from modules.evaluate.metrics import calc_metrics
from modules.config.config import config
from modules.model.multiLSTMModel import build_model
from modules.predict.predict import (
    load_model_bundle,
    calc_metrics_safe,
    safe_time_for_path,
    validate_required_cols,
    drawCorrectionGraph,
    drawRainGraph,
    makeResultChart,
)
from modules.data.db_data import make_df_from_db, fetch_wl_obs
from modules.utils.path_utils import load_paths


def make_inputs(df: pd.DataFrame, cfg: config, sx, sf):
    """
    cfg 기반 입력 생성
    - past: [0:seq_length] -> x_cols
    - future: [seq_length: seq_length+forecast_length] -> f_cols
    - label: [seq_length: seq_length+predict_length] -> y_cols
    """
    # past (관측)
    X = df.iloc[:cfg.seq_length][cfg.x_cols].to_numpy(dtype=np.float32)
    # future forecast (예보)
    F = df.iloc[cfg.seq_length: cfg.seq_length + cfg.forecast_length][cfg.f_cols].to_numpy(dtype=np.float32)

    Xs = sx.transform(X).reshape(1, X.shape[0], X.shape[1]) # 입력자료 1(관측) 데이터 스케일링
    Fs = sf.transform(F).reshape(1, F.shape[0], F.shape[1]) # 입력자료 2(예보) 데이터 스케일링

    return Xs, Fs


# 실행
def runPredict(modelName, CFG_NAME):

    target = "궁내교"
    base_time = "2024-07-25 18:30"

    CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))   # .../SERVER/modules
    BASE_DIR = os.path.dirname(CURRENT_DIR)                    # .../SERVER
    paths = load_paths()
    PROJECT_DIR = paths["BASE_DIR"]

    # 1) 최신 run_dir 찾고 summary 로드
    # 2) config 복원
    # 3) weights/scaler 경로
    # 4) scaler 로드
    # 5) 모델 빌드 + weights 로드 (standalone 핵심)

    manual_run_dir = os.path.join(paths["TRAIN_DIR"], CFG_NAME, modelName)

    run_dir, summary, cfg, model, sx, sf, sy = load_model_bundle(
        PROJECT_DIR,
        CFG_NAME,
        build_model,
        run_dir=manual_run_dir
    )

    # 6) 예측
    #예측 결과 파일 경로
    RESULT_DIR = os.path.join(run_dir, "results")
    os.makedirs(RESULT_DIR, exist_ok=True)

    df = make_df_from_db(base_time, cfg, config.rf_map, config.wl_map, profile="db", slide_step=0)
    validate_required_cols(df, cfg)

    # 관측 비교용 df (예측 구간 관측 수위)
    df_obs = fetch_wl_obs(base_time, cfg.predict_length, config.wl_map, profile="db")
    real = df_obs[cfg.y_cols].to_numpy(dtype=np.float32).reshape(-1)  # (predict_length,)

    Xs, Fs = make_inputs(df, cfg, sx, sf) # 입 / 출력 데이터

    pred_scaled = model.predict([Xs, Fs], verbose=0) # 모델 예측 수행
    pred_scaled = np.asarray(pred_scaled).reshape(-1, len(cfg.y_cols))  # (T, C) # 예측 결과 역스케일링 (원본 스케일로 변화)
    pred = sy.inverse_transform(pred_scaled).reshape(-1)  # (T,)

    # 메트릭 계산 (NaN/Inf 안전)
    m, mask = calc_metrics_safe(calc_metrics, real, pred)
    r2 = float(m["r2"])
    mse = float(m["mse"])
    mae = float(m["mae"])
    rmse = float(m["rmse"])

    if mask.sum() < 2:
        print("[WARN] metric 계산에 사용할 유효 샘플이 부족합니다.")

    print(f"[PRED] {base_time} | r2={r2:.4f} rmse={rmse:.4f}")

    # 그래프/강우/엑셀 저장
    # 1) 수위 그래프 저장
    # 그래프용 관측 72개 = (직전 36 + 예측구간 36)
    past_obs = df.iloc[:cfg.seq_length][cfg.y_cols].to_numpy(dtype=np.float32).reshape(-1)  # 36
    future_obs = real[:cfg.predict_length]  # 36
    real_plot = np.concatenate([past_obs, future_obs])  # 72

    fig1 = drawCorrectionGraph(target, real_plot, pred[:cfg.predict_length], "waterlevel", show=False)
    fig1.savefig(os.path.join(RESULT_DIR, f"{safe_time_for_path(base_time)}_waterlevel.png"))
    plt.close(fig1)

    # 2) 강우 그래프 저장
    fig2 = drawRainGraph(df.iloc[:cfg.model_fc_step].copy(), target, show=False)
    fig2.savefig(os.path.join(RESULT_DIR, f"{safe_time_for_path(base_time)}_rain.png"))
    plt.close(fig2)

    # 3) 엑셀 저장
    makeResultChart(df, base_time, target, RESULT_DIR, pred[:cfg.predict_length], r2, mse, mae, rmse)

    # 요약 출력 (print 포맷 실수 방지)
    print(
        f"\n[{base_time} SUMMARY]\n"
        f"r2={r2:.4f}, mse={mse:.4f}, mae={mae:.4f}, rmse={rmse:.4f}"
    )


if __name__ == "__main__":
    runPredict(modelName="20260226_093113", CFG_NAME="example_project")