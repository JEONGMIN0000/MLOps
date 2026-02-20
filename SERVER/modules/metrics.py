import numpy as np
from sklearn.metrics import mean_squared_error, mean_absolute_error, mean_absolute_percentage_error, r2_score
from scipy.stats import pearsonr

def rmse(y_true, y_pred): return np.sqrt(mean_squared_error(y_true, y_pred))
def mae(y_true, y_pred):  return mean_absolute_error(y_true, y_pred)
def mape(y_true, y_pred): return mean_absolute_percentage_error(y_true, y_pred)

def qer(y_true, y_pred):
    maxr = np.max(y_true); maxp = np.max(y_pred)
    return np.abs(((maxr - maxp) / maxr)) * 100 if maxr != 0 else np.nan

def calc_metrics(y_true, y_pred) -> dict:
    y_true = np.asarray(y_true).reshape(-1)
    y_pred = np.asarray(y_pred).reshape(-1)
    r, p = pearsonr(y_true, y_pred) if len(y_true) > 1 else (np.nan, np.nan)

    return {
        "mae": mae(y_true, y_pred),
        "mape": mape(y_true, y_pred),
        "rmse": rmse(y_true, y_pred),
        "r2": r2_score(y_true, y_pred),
        "cr2": (r**2) if np.isfinite(r) else np.nan,
        "qer": qer(y_true, y_pred),
        "pearson_r": r,
        "pearson_p": p,
    }