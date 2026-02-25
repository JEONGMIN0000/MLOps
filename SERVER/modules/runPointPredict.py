import os
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from metrics import calc_metrics
from config import config
from multiLSTMModel import build_model

from Predict import (
    load_model_bundle,
    calc_metrics_safe,
    safe_time_for_path,
    validate_required_cols,
    drawCorrectionGraph,
)
from db_data import make_df_from_db, fetch_wl_obs


def make_inputs(df: pd.DataFrame, cfg: config, sx, sf, n):
    """
    input1: n ~ n+PAST_STEP (관측 입력)
    input2: n+PAST_STEP ~ n+2*PAST_STEP (예보 입력)
    output: n+PAST_STEP ~ n+2*PAST_STEP (미래 관측 타겟)
    """
    a = n
    b = n + cfg.seq_length
    c = b + cfg.forecast_length

    # 데이터 길이 부족하면 종료
    if c > len(df):
        return None

    # past (관측)
    X = df.iloc[a:b][cfg.x_cols].to_numpy(dtype=np.float32)
    # future forecast (예보)
    F = df.iloc[b:c][cfg.f_cols].to_numpy(dtype=np.float32)

    # 스케일링
    Xs = sx.transform(X).reshape(1, X.shape[0], X.shape[1]) # 입력자료 1(관측) 데이터 스케일링
    Fs = sf.transform(F).reshape(1, F.shape[0], F.shape[1]) # 입력자료 2(예보) 데이터 스케일링

    return Xs, Fs


# 실행
def runPointPredict():

    target = "궁내교"
    base_time = "2024-07-23 18:30"
    modelName = "20260220_160344"
    CFG_NAME = "gn_example_project"

    time = 1        # 1 / 3 (시간)

    if (time == 1) :
        # 1시간
        HOUR_STEP = 6
        TOTAL_STEP = 6
    elif (time == 3) :
        #3시간
        HOUR_STEP = 18
        TOTAL_STEP = 18
    else :
        print( "오류 : 1시간/3시간만 지원")
        return

    CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))   # .../SERVER/modules
    BASE_DIR = os.path.dirname(CURRENT_DIR)                    # .../SERVER
    PROJECT_DIR = os.path.join(BASE_DIR, "projects", "example_project")

    # 1) 최신 run_dir 찾고 summary 로드
    # 2) config 복원
    # 3) weights/scaler 경로
    # 4) scaler 로드
    # 5) 모델 빌드 + weights 로드 (standalone 핵심)

    manual_run_dir = os.path.join(PROJECT_DIR, "logs", CFG_NAME, modelName)

    run_dir, summary, cfg, model, sx, sf, sy = load_model_bundle(PROJECT_DIR, CFG_NAME, build_model, run_dir=manual_run_dir)

    # 6) 예측
    #예측 결과 파일 경로
    RESULT_DIR = os.path.join(PROJECT_DIR, "result")
    os.makedirs(RESULT_DIR, exist_ok=True)

    # time=1이면 TOTAL_STEP=6 -> K=6이라 보면 slide_steps=5
    K = TOTAL_STEP
    slide_step = K - 1

    df = make_df_from_db(base_time, cfg, config.rf_map, config.wl_map, profile="db", slide_step=slide_step)
    validate_required_cols(df, cfg)

    # 관측 비교용: base_time부터 (predict_length + slide_step) 만큼 미래 관측 수위 확보
    df_obs = fetch_wl_obs(base_time, cfg.predict_length + slide_step, config.wl_map, profile="db")
    obs_future = df_obs[cfg.y_cols].to_numpy(dtype=np.float32).reshape(-1)

    obs_list, pred_list = [], []

    # 슬라이딩으로 TOTAL만큼 포인트 예측 
    for n in range(K):
        sample = make_inputs(df, cfg, sx, sf, n)
        if sample is None:
            break

        input1, input2 = sample

        # 예측(포인트)
        y_pred_scaled = model.predict([input1, input2], verbose=0)
        y_pred_scaled = np.asarray(y_pred_scaled).reshape(-1, len(cfg.y_cols))
        y_pred = sy.inverse_transform(y_pred_scaled).reshape(-1)  # (predict_length,)

        if HOUR_STEP >= len(y_pred):
            break

        # 관측(포인트): base_time + (n + HOUR_STEP)*10min 에 해당
        obs_idx = n + HOUR_STEP
        if obs_idx >= len(obs_future):
            break

        obs_list.append(float(obs_future[obs_idx]))
        pred_list.append(float(y_pred[HOUR_STEP]))

    obs_arr = np.array(obs_list, dtype=np.float32)
    pred_arr = np.array(pred_list, dtype=np.float32)

    #  metric (포인트 배열로 계산) 
    m, mask = calc_metrics_safe(calc_metrics, obs_arr, pred_arr)
    r2 = float(m["r2"])
    mse = float(m["mse"])
    mae = float(m["mae"])
    rmse = float(m["rmse"])

    if mask.sum() < 2:
        print("[WARN] metric 계산에 사용할 유효 샘플이 부족합니다.")

    print(f"[POINT-{time}H] {base_time} | r2={r2:.4f} rmse={rmse:.4f} (N={int(mask.sum())})")

    # CSV 저장 
    safe_time = safe_time_for_path(base_time)
    out_csv = os.path.join(RESULT_DIR, f"{safe_time}_point_{time}h.csv")
    pd.DataFrame({"obs": obs_arr, "pred": pred_arr}).to_csv(out_csv, index=False, encoding="utf-8-sig")

    # 그래프 1장 저장 
    # y_real = (앞 36 관측) + (포인트 관측 K개)
    # y_pred = (포인트 예측 K개)
    past_obs = df.iloc[:cfg.seq_length][cfg.y_cols].to_numpy(dtype=np.float32).reshape(-1)

    # 앞 36을 항상 맞추기(부족하면 NaN 패딩, 넘치면 마지막 36)
    if len(past_obs) < cfg.predict_length:
        pad = np.full(cfg.predict_length - len(past_obs), np.nan, dtype=np.float32)
        past_obs = np.concatenate([pad, past_obs])
    elif len(past_obs) > cfg.predict_length:
        past_obs = past_obs[-cfg.predict_length:]

    y_real_plot = np.concatenate([past_obs, obs_arr])  # 길이 = 36 + K
    y_pred_plot = pred_arr                             # 길이 = K

    fig = drawCorrectionGraph(
        target,
        y_real_plot,
        y_pred_plot,
        pred_type=f"point_{time}h",
        show=False
    )

    out_png = os.path.join(RESULT_DIR, f"{safe_time}_point_{time}h.png")
    fig.savefig(out_png, dpi=150, bbox_inches="tight")
    plt.close(fig)

    # 요약 출력 (print 포맷 실수 방지)
    print(
        f"\n[{base_time} SUMMARY]\n"
        f"r2={r2:.4f}, mse={mse:.4f}, mae={mae:.4f}, rmse={rmse:.4f}"
    )


if __name__ == "__main__":
    runPointPredict()