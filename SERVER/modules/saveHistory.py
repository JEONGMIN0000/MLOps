import os, json
import pandas as pd
from datetime import datetime
from typing import Dict, Any, Tuple, Optional

def make_run_dir(base_dir: str, config_name: str) -> str:
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    run_dir = os.path.abspath(os.path.join(base_dir, config_name, ts))

    # 동일 이름의 "파일"이 있으면 에러
    if os.path.exists(run_dir) and not os.path.isdir(run_dir):
        raise RuntimeError(f"run_dir path exists but is not a directory: {run_dir}")

    # run root
    os.makedirs(run_dir, exist_ok=True)

    # subdirs
    os.makedirs(os.path.join(run_dir, "models"), exist_ok=True)
    os.makedirs(os.path.join(run_dir, "logs"), exist_ok=True)
    
    return run_dir

def _count_samples(ts: Tuple) -> Dict[str, Any]:
    X, F, Y, I = ts
    return {
        "N": int(X.shape[0]),
        "x_shape": list(X.shape),
        "f_shape": list(F.shape),
        "y_shape": list(Y.shape),
    }

def save_dataset_meta(
    run_dir: str,
    cfg,
    split_info: Dict[str, Any],
    train_ts: Tuple,
    valid_ts: Tuple,
    test_ts: Tuple,
    timestep_minutes: int = 10,
    hindcast_assumption: bool = True,
    extra: Optional[Dict[str, Any]] = None,
    save: bool = True,
) -> Dict[str, Any]:

    meta = {
        "dataset_name": getattr(cfg, "name", None),
        "target": getattr(cfg, "target", None),
        "timestep_minutes": int(timestep_minutes),

        "sequence": {
            "seq_length": int(getattr(cfg, "seq_length", -1)),
            "lead_time": int(getattr(cfg, "lead_time", -1)),
            "predict_length": int(getattr(cfg, "predict_length", -1)),
            "forecast_length": int(getattr(cfg, "forecast_length", -1)),
            "model_fc_step": int(getattr(cfg, "model_fc_step", -1)),
        },

        "columns": {
            "x_cols": list(getattr(cfg, "x_cols", [])),
            "f_cols": list(getattr(cfg, "f_cols", [])),
            "y_cols": list(getattr(cfg, "y_cols", [])),
        },

        "split": split_info,

        "samples": {
            "train": _count_samples(train_ts),
            "valid": _count_samples(valid_ts),
            "test":  _count_samples(test_ts),
        },

        "hindcast_assumption": bool(hindcast_assumption),
    }

    if extra:
        meta["extra"] = extra

    if save:
        save_json(os.path.join(run_dir, "dataset_meta.json"), meta)

    return meta

def save_json(path: str, obj):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)

def append_csv_row(path: str, row_dict: dict):
    df = pd.DataFrame([row_dict])
    if os.path.exists(path):
        df.to_csv(path, mode="a", header=False, index=False, encoding="utf-8-sig")
    else:
        df.to_csv(path, index=False, encoding="utf-8-sig")