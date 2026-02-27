import numpy as np
from sklearn.metrics import (
    mean_squared_error,
    mean_absolute_error,
    mean_absolute_percentage_error,
    r2_score,
)
from scipy.stats import pearsonr


def mse(y_true, y_pred) -> float:
    return float(mean_squared_error(y_true, y_pred))

def rmse(y_true, y_pred) -> float:
    return float(np.sqrt(mean_squared_error(y_true, y_pred)))

def mae(y_true, y_pred) -> float:
    return float(mean_absolute_error(y_true, y_pred))

def mape(y_true, y_pred) -> float:
    return float(mean_absolute_percentage_error(y_true, y_pred))

def qer(y_true, y_pred) -> float:
    """첨두 오차율(%)"""
    y_true = np.asarray(y_true).reshape(-1)
    y_pred = np.asarray(y_pred).reshape(-1)
    maxr = float(np.max(y_true)) if y_true.size else float("nan")
    maxp = float(np.max(y_pred)) if y_pred.size else float("nan")
    return float(np.abs((maxr - maxp) / maxr) * 100.0) if np.isfinite(maxr) and maxr != 0.0 else float("nan")

def _safe_pearson(y_true_1d, y_pred_1d):
    if y_true_1d.size < 2:
        return float("nan"), float("nan")
    if np.std(y_true_1d) == 0 or np.std(y_pred_1d) == 0:
        return float("nan"), float("nan")
    r, p = pearsonr(y_true_1d, y_pred_1d)
    return float(r), float(p)

def calc_metrics(y_true, y_pred) -> dict:
    y_true = np.asarray(y_true).reshape(-1)
    y_pred = np.asarray(y_pred).reshape(-1)

    r, p = _safe_pearson(y_true, y_pred)

    out = {
        "mae": mae(y_true, y_pred),
        "mape": mape(y_true, y_pred),
        "mse": mse(y_true, y_pred),
        "rmse": rmse(y_true, y_pred),
        "r2": float(r2_score(y_true, y_pred)) if y_true.size else float("nan"),
        "cr2": float(r * r) if np.isfinite(r) else float("nan"),
        "qer": qer(y_true, y_pred),
        "pearson_r": r,
        "pearson_p": p,
    }
    return out
