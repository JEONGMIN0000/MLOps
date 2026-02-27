import os
import glob
import pandas as pd
import numpy as np
import json
import pickle

from modules.config.config import config
from modules.data.dataset import RENAME_MAP

import matplotlib.pyplot as plt
import matplotlib
matplotlib.rcParams['font.family'] = 'Malgun Gothic'
matplotlib.rcParams['axes.unicode_minus'] = False


# csv 인코딩 
def read_csv_safe(path: str) -> pd.DataFrame:
    for enc in ("utf-8", "utf-8-sig", "cp949", "euc-kr"):
        try:
            return pd.read_csv(path, encoding=enc)
        except UnicodeDecodeError:
            pass
    return pd.read_csv(path, encoding="cp949", errors="replace")


# json 파일 dict로 로딩
def load_json(path: str) -> dict:
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


# 스케일러 로드
def load_scalers(path: str):
    with open(path, "rb") as f:
        obj = pickle.load(f)

        if isinstance(obj, dict) and all(k in obj for k in ("sx", "sf", "sy")):
            return obj["sx"], obj["sf"], obj["sy"]

        sx = obj
        sf = pickle.load(f)
        sy = pickle.load(f)
        return sx, sf, sy


# 파일명 정리
def safe_time_for_path(s: str) -> str:
    return str(s).replace(":", "").replace("/", "_").replace("\\", "_")


# runPredict / runPointPredict 에서 반복되는 코드 (최신 run_dir 찾기, cfg 복원, scaler 로드, model build + weights 로드) 
def load_model_bundle(project_dir: str, cfg_name: str, build_model_fn, run_dir: str):
    # 1) 해당 run_dir 찾기 ( 없으면 : 최신 run_dir 찾기 ) + summary 로드
    
    if not os.path.isdir(run_dir):
        raise FileNotFoundError(f"Specified run_dir not found: {run_dir}")
    print("📂 Using specified run dir:", run_dir)

    summary = load_json(os.path.join(run_dir, "logs", "run_summary.json"))

    # 2) config 복원
    cfg = config(**summary["config"])  # config는 dataclass + to_dict()로 저장됨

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
    model = build_model_fn(cfg, cfg.x_cols, cfg.f_cols, cfg.y_cols)  # 훈련 구조와 동일해야 load_weights 성공
    model.load_weights(weights_path)
    print("✅ weights loaded")

    return run_dir, summary, cfg, model, sx, sf, sy    


# 데이터 컬럼 정규화 / 검증
def normalize_testdata_columns(df: pd.DataFrame) -> pd.DataFrame:
    """
    tes'tdata 컬럼이 '성남시(구미초교)' 같은 형태면,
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


# 컬럼 검증
def validate_required_cols(df: pd.DataFrame, cfg: config):
    need = list(cfg.x_cols) + list(cfg.f_cols) + list(cfg.y_cols)
    miss = [c for c in need if c not in df.columns]
    if miss:
        raise KeyError(
            "testdata columns are missing required columns for this config.\n"
            f"missing: {miss}\n"
            f"available: {list(df.columns)}"
        )


# metric 안전 계산 (NaN/Inf 방지)
def calc_metrics_safe(calc_metrics_fn, y_true: np.ndarray, y_pred: np.ndarray):
    """
    pearsonr 등에서 NaN/Inf로 터지는 것 방지:
    - finite mask 적용
    - 유효 샘플 2개 미만이면 전부 NaN 반환
    """
    y_true = np.asarray(y_true).reshape(-1)
    y_pred = np.asarray(y_pred).reshape(-1)

    n = min(len(y_true), len(y_pred))
    y_true = y_true[:n]
    y_pred = y_pred[:n]

    mask = np.isfinite(y_true) & np.isfinite(y_pred)
    if mask.sum() < 2:
        return {"r2": np.nan, "mse": np.nan, "mae": np.nan, "rmse": np.nan}, mask

    m = calc_metrics_fn(y_true[mask], y_pred[mask])
    return m, mask


# 수위-유량 변환 곡선
def HQCurve(waterlevel):
    if waterlevel >= 0.54 and waterlevel <= 1.31:
        return 40.769 * (waterlevel - 0.540) ** 1.728
    elif waterlevel > 1.31 and waterlevel <= 2.42:
        return 13.779 * (waterlevel - 0.040) ** 2.649
    else:
        return 22.778 * (waterlevel - 0.400) ** 2.552


# 유량-수위 변환 곡선
def QHCurve(flow):
    if flow >= HQCurve(0.54) and flow <= HQCurve(1.31):
        return 0.540 + (flow / 40.769) ** (1 / 1.728)
    elif flow > HQCurve(1.31) and flow <= HQCurve(2.42):
        return 0.040 + (flow / 13.779) ** (1 / 2.649)
    else:
        return 0.400 + (flow / 22.778) ** (1 / 2.552)


# 예측 결과 비교 그래프
# y_real : 관측, y_pred : 예측
def drawCorrectionGraph(target, y_real, y_pred, pred_type, show=False):
    Y_Min = 0.7 if target == "궁내교" else 1.5
    Y_Max = 3.0 if target == "궁내교" else 5.5

    fig, ax = plt.subplots(figsize=(15, 8))

    start = len(y_real) - len(y_pred)  # 보통 72-36=36

    #예측 시작 지점 체크
    ax.axvline(start - 0.5, linestyle="--", linewidth=1, color="gray")

    # 관측(보정) 수위 그래프 
    ax.plot(range(len(y_real)), y_real, label='obs') # 과거 + 미래 = 72step
    # ax.plot(y_real[:start]) # 과거 실측
    # ax.plot(range(start, len(y_real)), y_real[start:], label='obs') # 미래 실측

    # 예측 수위 그래프
    ax.plot(range(start, start + len(y_pred)), y_pred, label='pred')

    # 그래프 설정
    ax.set_title(f'{target} - 수위 예측 결과 ({pred_type})')
    ax.set_xlabel('time (10분 단위)')
    ax.set_ylabel('waterlevel(m)', fontsize=15)
    ax.grid(True)
    ax.legend(loc='upper left')
    ax.set_ylim(Y_Min, Y_Max)

    if show:
        plt.show()

    return fig


# 강우 그래프
def drawRainGraph(df, target, show=False):
    if target == '궁내교':
        col = 'R_궁내교_Ti'
        title = '궁내교 Ti'
        y_max = 22
    elif target == '대곡교':
        col = 'R_대곡교_Ti'
        title = '대곡교 Ti'
        y_max = 19
    else:
        raise ValueError("target must be '궁내교' or '대곡교'")

    x = range(len(df))
    rain = df[col].values

    fig, ax = plt.subplots(figsize=(15, 4))
    ax.bar(x, -rain, width=0.5, label=col)
    ax.axhline(0, color='black', linewidth=0.5)
    ax.set_xlabel('step')
    ax.set_ylabel('Ti (mm)')
    ax.set_ylim(-y_max, 0)
    ax.set_title(title)
    fig.tight_layout()

    if show:
        plt.show()

    return fig


# 결과 엑셀 저장
def makeResultChart(data, date, target, out_dir, y_pred, r2, mse, mae, rmse):
    # 저장 경로
    os.makedirs(out_dir, exist_ok=True)  # 폴더 없으면 생성(자잘한 에러 방지)
    safe_date = safe_time_for_path(str(date))  # 콜론/슬래시 등 제거
    out_path = os.path.join(out_dir, f"{safe_date}.xlsx") 

    ROW_START = 36 # 엑셀 38행 (0-based)
    ROW_END = 72 # 엑셀 73행 (end exclusive)
    N_WRITE = ROW_END - ROW_START # 36개
    METRIC_ROW = 0 # 엑셀 2행

    pred_col = {"궁내교": "궁내교 예측수위", "대곡교": "대곡교 예측수위"}
    metric_col = {
        "궁내교": ["궁내교 R2", "궁내교 MSE", "궁내교 MAE", "궁내교 RMSE"],
        "대곡교": ["대곡교 R2", "대곡교 MSE", "대곡교 MAE", "대곡교 RMSE"],
    }

    if os.path.exists(out_path):
        print(" 기존 파일 로드 : ", out_path)
        dfs = pd.read_excel(out_path)
    else:
        print(" 신규 파일 생성 : ", out_path)
        dfs = data.copy()

    pred_col = pred_col[target]

    # 컬럼 없으면 생성
    for col in ["궁내교 예측수위", "대곡교 예측수위"]:
        if col not in dfs.columns:
            dfs[col] = np.nan

    for cols in metric_col.values():
        for c in cols:
            if c not in dfs.columns:
                dfs[c] = np.nan

    # 예측수위 값 추가
    y_pred_36 = np.asarray(y_pred).reshape(-1)[:N_WRITE]
    col_idx = dfs.columns.get_indexer([pred_col])[0] # 항상 정수 1개
    dfs.iloc[ROW_START:ROW_END, col_idx] = y_pred_36

    # 평가 메트릭 값 추가
    metric_cols = metric_col[target]
    dfs.loc[METRIC_ROW, metric_cols] = [r2, mse, mae, rmse]

    # 저장
    reverse_map = {v: k for k, v in RENAME_MAP.items()}  # R_ -> 성남시(...)
    dfs_save = dfs.rename(columns=reverse_map)
    print("저장 컬럼:", dfs_save.columns.tolist())  # 확인
    dfs_save.to_excel(out_path, index=False)
    print("✅ 저장 완료:", out_path)
