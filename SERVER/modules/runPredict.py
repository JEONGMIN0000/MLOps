# runPredict.py  (standalone: build once + load_weights)
import os
import glob
import json
import pickle
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from metrics import calc_metrics
from config import config
from multiLSTMModel import build_model  # 훈련 모델 구조 그대로 빌드 :contentReference[oaicite:3]{index=3}
import Predict  


# -----------------------------
# utils
# -----------------------------
def read_csv_safe(path: str) -> pd.DataFrame:
    for enc in ("utf-8", "utf-8-sig", "cp949", "euc-kr"):
        try:
            return pd.read_csv(path, encoding=enc)
        except UnicodeDecodeError:
            pass
    return pd.read_csv(path, encoding="cp949", errors="replace")


def load_json(path: str) -> dict:
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def load_scalers(path: str):
    with open(path, "rb") as f:
        obj = pickle.load(f)

        if isinstance(obj, dict) and all(k in obj for k in ("sx", "sf", "sy")):
            return obj["sx"], obj["sf"], obj["sy"]

        sx = obj
        sf = pickle.load(f)
        sy = pickle.load(f)
        return sx, sf, sy



def find_latest_run_dir(project_dir: str, cfg_name: str) -> str:
    """
    models/<cfg.name>/<timestamp>/run_summary.json 또는
    logs/<cfg.name>/<timestamp>/run_summary.json 중 최신 탐색
    """
    candidates = []

    for base in (
        os.path.join(project_dir, "models", cfg_name),
        os.path.join(project_dir, "logs", cfg_name),
    ):
        if not os.path.isdir(base):
            continue
        for d in glob.glob(os.path.join(base, "*")):
            if os.path.isdir(d) and os.path.exists(os.path.join(d, "run_summary.json")):
                candidates.append(d)

    if not candidates:
        raise FileNotFoundError(
            f"run_summary.json not found under models/logs for cfg_name={cfg_name}\n"
            f"searched: {os.path.join(project_dir,'models',cfg_name)} and logs"
        )

    candidates = sorted(candidates, reverse=True)  # timestamp 폴더명 역순 = 최신일 확률 높음
    return candidates[0]


def normalize_testdata_columns(df: pd.DataFrame) -> pd.DataFrame:
    """
    testdata 컬럼이 '성남시(구미초교)' 같은 형태면,
    config 기본 컬럼명('R_구미초교', 'WL_궁내교' 등)으로 rename 해서
    cfg.x_cols/f_cols/y_cols로 바로 인덱싱 가능하게 만든다. :contentReference[oaicite:6]{index=6}
    """
    rename_map = {
        # 강우(mm)
        "성남시(한국학중앙연구원)": "R_한국학중앙연구원",
        "성남시(대장동)": "R_대장동",
        "성남시(구미초교)": "R_구미초교",
        "서울시(대곡교)": "R_대곡교",
        "성남시(성남북초교)": "R_성남북초교",
        "광주시(남한산초교)": "R_남한산초교",

        # 예보강우 Ti
        "궁내교_Ti": "R_궁내교_Ti",
        "대곡교_Ti": "R_대곡교_Ti",

        # 수위
        "성남시(궁내교)_WL": "WL_궁내교",
        "서울시(대곡교)_WL": "WL_대곡교",
    }

    cols = set(df.columns)
    if any(k in cols for k in rename_map.keys()):
        df = df.rename(columns={k: v for k, v in rename_map.items() if k in cols})

    return df


def validate_required_cols(df: pd.DataFrame, cfg: config):
    need = list(cfg.x_cols) + list(cfg.f_cols) + list(cfg.y_cols)
    miss = [c for c in need if c not in df.columns]
    if miss:
        raise KeyError(
            "testdata columns are missing required columns for this config.\n"
            f"missing: {miss}\n"
            f"available: {list(df.columns)}"
        )


def make_inputs(df: pd.DataFrame, cfg: config, sx, sf):
    """
    cfg 기반 입력 생성
    - past: [0:seq_length] -> x_cols
    - future: [seq_length: seq_length+forecast_length] -> f_cols
    - label: [seq_length: seq_length+predict_length] -> y_cols
    """
    X = df.iloc[:cfg.seq_length][cfg.x_cols].to_numpy(dtype=np.float32)
    F = df.iloc[cfg.seq_length: cfg.seq_length + cfg.forecast_length][cfg.f_cols].to_numpy(dtype=np.float32)
    Y = df.iloc[cfg.seq_length: cfg.seq_length + cfg.predict_length][cfg.y_cols].to_numpy(dtype=np.float32)

    # 그래프용 관측 72개 = (직전 36 + 예측구간 36)
    obs_start = max(0, cfg.seq_length - cfg.predict_length)
    obs_end   = cfg.seq_length + cfg.predict_length
    Y_plot = df.iloc[obs_start:obs_end][cfg.y_cols].to_numpy(dtype=np.float32)

    Xs = sx.transform(X).reshape(1, X.shape[0], X.shape[1]) # 입력자료 1(관측) 데이터 스케일링
    Fs = sf.transform(F).reshape(1, F.shape[0], F.shape[1]) # 입력자료 2(예보) 데이터 스케일링

    # Y는 원단위일 가능성이 높음(보통 raw testdata). 메트릭/그래프용
    real = Y.reshape(-1)         # 36 (메트릭/정답 비교용)
    real_plot = Y_plot.reshape(-1)  #  72 (그래프용)

    return Xs, Fs, real, real_plot


# -----------------------------
# 실행
# -----------------------------
def runPredict():

    target = "궁내교"

    CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))   # .../SERVER/modules
    BASE_DIR = os.path.dirname(CURRENT_DIR)                    # .../SERVER
    PROJECT_DIR = os.path.join(BASE_DIR, "projects", "example_project")

    CFG_NAME = "gn_example_project"

    # 1) 최신 run_dir 찾고 summary 로드
    run_dir = find_latest_run_dir(PROJECT_DIR, CFG_NAME)
    print("📂 Latest run dir:", run_dir)

    summary = load_json(os.path.join(run_dir, "run_summary.json"))

    # 2) config 복원
    cfg = config(**summary["config"])  # config는 dataclass + to_dict()로 저장됨 :contentReference[oaicite:7]{index=7}

    # 3) weights/scaler 경로
    saved = summary.get("saved", {})
    weights_path = saved.get("weights_path")
    scaler_path = saved.get("scaler_path")

    if not weights_path or not os.path.exists(weights_path):
        raise FileNotFoundError(f"weights_path not found in summary or missing file: {weights_path}")
    if not scaler_path or not os.path.exists(scaler_path):
        raise FileNotFoundError(f"scaler_path not found in summary or missing file: {scaler_path}")

    print("✅ weights:", weights_path)
    print("✅ scaler :", scaler_path)

    # 4) scaler 로드
    sx, sf, sy = load_scalers(scaler_path)

    # 5) 모델 빌드 + weights 로드 (standalone 핵심)
    model = build_model(cfg, cfg.x_cols, cfg.f_cols, cfg.y_cols)  # 훈련 구조와 동일해야 load_weights 성공 :contentReference[oaicite:8]{index=8}
    model.load_weights(weights_path)
    print("✅ weights loaded")

    # 6) testdata 전부 예측
    TESTDATA_DIR = os.path.join(PROJECT_DIR, "testdata")
    test_files = sorted(
        glob.glob(os.path.join(TESTDATA_DIR, "*.csv")) +
        glob.glob(os.path.join(TESTDATA_DIR, "*.xlsx"))
    )

    #예측 결과 파일 경로
    RESULT_DIR = os.path.join(PROJECT_DIR, "result")
    os.makedirs(RESULT_DIR, exist_ok=True)

    if not test_files:
        raise FileNotFoundError(f"No testdata files in: {TESTDATA_DIR}")

    print("불러온 파일 목록:", [os.path.splitext(os.path.basename(p))[0] for p in test_files])

    # Predict.py 전역 Y_Min/Y_Max 세팅 (그래프 축 고정용)
    Predict.Y_Min = 0.7 if target == "궁내교" else 1.5
    Predict.Y_Max = 3.0 if target == "궁내교" else 5.5

    rows = []

    for fp in test_files:
        name = os.path.splitext(os.path.basename(fp))[0]  # 20200802 같은 키
        ext = os.path.splitext(fp)[1].lower()

        if ext == ".csv":
            df = read_csv_safe(fp)
        else:
            df = pd.read_excel(fp)

        df = normalize_testdata_columns(df)
        validate_required_cols(df, cfg)

        Xs, Fs, real, real_plot = make_inputs(df, cfg, sx, sf) # 입 / 출력 데이터 

        pred_scaled = model.predict([Xs, Fs], verbose=0) # 모델 예측 수행
        pred_scaled = np.asarray(pred_scaled).reshape(-1, len(cfg.y_cols))  # (T, C) # 예측 결과 역스케일링 (원본 스케일로 변화) 

        pred = sy.inverse_transform(pred_scaled).reshape(-1)  # (T,)

        # 메트릭 계산
        n = min(len(real), len(pred))
        m = calc_metrics(real[:n], pred[:n])
        r2 = float(m["r2"])
        mse = float(m["mse"])
        mae = float(m["mae"])
        rmse = float(m["rmse"])

        print(f"[PRED] {name} | r2={r2:.4f} rmse={rmse:.4f}")

        # 그래프/강우/엑셀 저장
        # 1) 수위 그래프 저장
        fig1 = Predict.drawCorrectionGraph(target, real_plot, pred[:n], "waterlevel", show=False)
        wl_png = os.path.join(RESULT_DIR, f"{name}_waterlevel.png")
        fig1.savefig(wl_png, dpi=150, bbox_inches="tight")
        plt.close(fig1)

        # 2) 강우 그래프 저장
        fig2 = Predict.drawRainGraph(df.iloc[:cfg.model_fc_step].copy(), target, show=False)
        rain_png = os.path.join(RESULT_DIR, f"{name}_rain.png")
        fig2.savefig(rain_png, dpi=150, bbox_inches="tight")
        plt.close(fig2)

        # 3) 엑셀 저장
        Predict.makeResultChart(df, name, target, RESULT_DIR, pred[:n], r2, mse, mae, rmse)

        rows.append({"date": name, "r2": r2, "mse": mse, "mae": mae, "rmse": rmse})

    # 요약 출력
    out_df = pd.DataFrame(rows).sort_values("date")
    print("\n[ALL TESTDATA SUMMARY]\n", out_df.to_string(index=False))

if __name__ == "__main__":
    runPredict()