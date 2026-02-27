from modules.config.config import config
from modules.data.dataset import load_data, clean_reform, summarize_event_ranges
from modules.data.sequence import fit_scalers, apply_scalers, make_sequence_data
from modules.model.multiLSTMModel import build_model, compile_model
from modules.result.saveHistory import make_run_dir, save_dataset_meta, save_json
from modules.result.saveModel import saveModel

import os
import pandas as pd
import random
import numpy as np
import tensorflow as tf

from modules.utils.path_utils import load_paths

def set_seed(seed: int, deterministic: bool = False):
    random.seed(seed) # 파이썬 random
    np.random.seed(seed) # numpy 난수
    tf.random.set_seed(seed) # TensorFlow 내부 난수
    if deterministic:
        try:
            tf.config.experimental.enable_op_determinism()
        except Exception:
            pass

def get_ev_filename(df: pd.DataFrame) -> str:
    return os.path.basename(str(df.attrs.get("file_name", "")))

def filter_events_by_filename(events, file_list):
    wanted = {os.path.basename(x) for x in file_list}
    return [df for df in events if get_ev_filename(df) in wanted]

def col_validate(events, cfg):
    available = set()
    for df in events:
        available |= set(df.columns)

    # 최소 안전선
    for col in (cfg.x_cols + cfg.f_cols + cfg.y_cols):
        if col not in available:
            raise RuntimeError(f"Selected column not found in dataset: {col}")

    if len(cfg.y_cols) == 0:
        raise RuntimeError("y_cols must not be empty.")


def runTrain(cfg):

    set_seed(cfg.seed, cfg.deterministic)

    # 2, 3) run dir 생성 , 데이터셋 조회
    paths = load_paths()

    dataset_name = cfg.name  # 예: "gn_example_project"

    DATA_PATH = os.path.join(paths["DATASET_DIR"], dataset_name, "files", "*.csv")
    run_dir = make_run_dir(paths["TRAIN_DIR"], cfg.name)

    raw = load_data(DATA_PATH)

    # COL_ORDER 기준 정제 
    events = clean_reform(raw)

    # 최소 검증
    col_validate(events, cfg)

    # 4) train/valid/test 이벤트 분할
    # 파일명 기반 분할
    train_ev = filter_events_by_filename(events, cfg.dataset_files["train"])
    valid_ev = filter_events_by_filename(events, cfg.dataset_files["valid"])
    test_ev  = filter_events_by_filename(events, cfg.dataset_files["test"])

    split_info = {
        "dataset_files": cfg.dataset_files,
        "train_ranges": summarize_event_ranges(train_ev),
        "valid_ranges": summarize_event_ranges(valid_ev),
        "test_ranges": summarize_event_ranges(test_ev),
    }

    print("[INFO] train_ev:", len(train_ev), "valid_ev:", len(valid_ev), "test_ev:", len(test_ev))
    if len(train_ev) == 0:
        raise RuntimeError("train_ev is empty. Check file_name injection + dataset_files.")
    
    # 학습전에 출력
    print("[INFO] run_dir:", run_dir)
    print("[INFO] split_info:", split_info)

    # 5) 스케일러 fit(훈련셋만) + 전체 적용
    sx, sf, sy = fit_scalers(train_ev, cfg.x_cols, cfg.f_cols, cfg.y_cols)
    train_sc = apply_scalers(train_ev, sx, sf, sy, cfg.x_cols, cfg.f_cols, cfg.y_cols)
    valid_sc = apply_scalers(valid_ev, sx, sf, sy, cfg.x_cols, cfg.f_cols, cfg.y_cols)
    test_sc  = apply_scalers(test_ev,  sx, sf, sy, cfg.x_cols, cfg.f_cols, cfg.y_cols)

    # 6) 시퀀스 생성
    train_ts = make_sequence_data(train_sc, cfg.x_cols, cfg.f_cols, cfg.y_cols, cfg.seq_length, cfg.lead_time, cfg.predict_length, forecast_length=cfg.forecast_length)
    valid_ts = make_sequence_data(valid_sc, cfg.x_cols, cfg.f_cols, cfg.y_cols, cfg.seq_length, cfg.lead_time, cfg.predict_length, forecast_length=cfg.forecast_length)
    test_ts  = make_sequence_data(test_sc,  cfg.x_cols, cfg.f_cols, cfg.y_cols, cfg.seq_length, cfg.lead_time, cfg.predict_length, forecast_length=cfg.forecast_length)

    # 7) 모델 build/compile
    model = build_model(cfg, cfg.x_cols, cfg.f_cols, cfg.y_cols)
    model = compile_model(model, cfg)

    # 8) 학습 수행
    trainer = saveModel(cfg, run_dir)
    hist, train_info, model = trainer.fit(model, train_ts, valid_ts)

    # 9) 저장 (weights + scaler)
    save_info = trainer.save_model(model, sx=sx, sf=sf, sy=sy)   # 내부에서 model.save(...)
    weights_path = save_info["weights_path"]
    log_dir = os.path.join(run_dir, "logs")
    os.makedirs(log_dir, exist_ok=True)
    print("[INFO] saved weights:", weights_path)

    # 10) 평가/결과 표출
    eval_results = trainer.evaluate(model, {"train": train_ts, "valid": valid_ts, "test": test_ts}, sy=sy)  # 파일 로드 없이 바로 inverse_transform

    # 11) 결과 저장
    print('[ Summary is starting. ] ') 
    summary_row = {
        "name": cfg.name,
        "target": cfg.target,
        "best_epoch": train_info["best_epoch"],
        "train_loss": eval_results["train"]["loss"],
        "valid_loss": eval_results["valid"]["loss"],
        "test_loss":  eval_results["test"]["loss"],
        "train_r2": eval_results["train"]["R2"],
        "valid_r2": eval_results["valid"]["R2"],
        "test_r2":  eval_results["test"]["R2"],
    }

    # dataset_meta 저장
    save_dataset_meta(log_dir, cfg, split_info, train_ts, valid_ts, test_ts, timestep_minutes=10, hindcast_assumption=True, save=True)

    #summary 저장
    summary = {
        "run_dir": run_dir,
        "saved": save_info,            # weights/scaler 경로
        "config": cfg.to_dict(),
        "split_info": split_info,
        "train_info": train_info,
        "eval": eval_results,
        "summary_row": summary_row,
    }

    save_json(os.path.join(log_dir, "run_summary.json"), summary)
    print('[ Summary is finished. ] ') 
    return summary


# Main 실행
if __name__ == "__main__":

    #테스트용
    cfg = config(
        name="example_project",
        target="궁내교",
        seq_length=36,
        predict_length=36,
        epochs=200,
        lr=0.0005,
        loss="mean_absolute_error",
        early_stop=10,
        num_of_layer=18,
        dataset_files={
            "train": ["2014_001.csv", "2017_001.csv", "2018_001.csv", "2020_001.csv", "2022_001.csv", "2022_002.csv"],
            "valid": ["2022_003.csv", "2023_001.csv"],
            "test":  ["2024_001.csv"]
        },
        x_cols=["R_대곡교", "R_구미초교", "WL_궁내교", "WL_대곡교"],
        f_cols=["R_대곡교", "R_구미초교", "R_대곡교_Ti"],
        y_cols=["WL_궁내교"],
    )

    # 학습수행
    runTrain(cfg)