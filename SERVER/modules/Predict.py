# runPredict.py (MINIMAL PATCH VERSION)

import os
import pandas as pd
import numpy as np

import matplotlib.pyplot as plt
import matplotlib
matplotlib.rcParams['font.family'] = 'Malgun Gothic'
matplotlib.rcParams['axes.unicode_minus'] = False


def HQCurve(waterlevel):
    if waterlevel >= 0.54 and waterlevel <= 1.31:
        return 40.769 * (waterlevel - 0.540) ** 1.728
    elif waterlevel > 1.31 and waterlevel <= 2.42:
        return 13.779 * (waterlevel - 0.040) ** 2.649
    else:
        return 22.778 * (waterlevel - 0.400) ** 2.552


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

    ax.axvline(start - 0.5, linestyle="--", linewidth=1, color="gray")
    ax.plot(np.arange(len(y_real)), y_real, label="obs")
    ax.plot(np.arange(start, start + len(y_pred)), y_pred, label="pred")

    ax.set_ylim(Y_Min, Y_Max)
    ax.legend(loc="upper left")
    ax.set_title(f"Tancheon {pred_type} Prediction Result")
    ax.set_xlabel("step")
    ax.set_ylabel(f"{pred_type}(m)")

    fig.tight_layout()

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
    out_path = f"{out_dir}/{date}.xlsx"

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
    dfs.to_excel(out_path, index=False)
    print("✅ 저장 완료:", out_path)

