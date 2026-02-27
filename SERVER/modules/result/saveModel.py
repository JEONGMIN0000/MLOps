import os
import pickle
import numpy as np
from datetime import datetime
import tensorflow as tf
# from tensorflow.keras.callbacks import EarlyStopping
EarlyStopping = tf.keras.callbacks.EarlyStopping
from scipy.stats import pearsonr
from sklearn.metrics import mean_squared_error, mean_absolute_error, mean_absolute_percentage_error, r2_score
from modules.evaluate.metrics import calc_metrics
CSVLogger = tf.keras.callbacks.CSVLogger
TensorBoard = tf.keras.callbacks.TensorBoard


def _rmse(real, pred):
    return float(np.sqrt(mean_squared_error(real, pred)))


def _mae(real, pred):
    return float(mean_absolute_error(real, pred))


def _mape(real, pred):
    return float(mean_absolute_percentage_error(real, pred))


def _qer(real, pred):
    # 첨두 오차율(%)
    maxr = float(np.max(real))
    maxp = float(np.max(pred))
    if maxr == 0.0:
        return float("nan")
    return float(np.abs((maxr - maxp) / maxr) * 100.0)


def process_metric(v_real, v_pred):
    # v_real, v_pred: (N, C) shape, already inverse-scaled
    m = calc_metrics(v_real, v_pred)

    return {
        "MAE": float(m["mae"]),
        "MAPE": float(m["mape"]),
        "RMSE": float(m["rmse"]),
        "R2": float(m["r2"]),
        "CR2": float(m["cr2"]),
        "QER": float(m["qer"]),
    }


def make_sample_weight(trainY, threshold: float, weight: float, min_cnt: int = 0):
    original_shape = trainY.shape
    y2 = trainY.reshape(original_shape[0], -1)
    exceed_count = np.sum(y2 > threshold, axis=1)
    focus = exceed_count > min_cnt
    w = np.ones(original_shape[0])
    w[focus] = weight
    w /= np.mean(w)
    return w

def shuffle_dataset(x, f, y, i):
    index = np.arange(x.shape[0]) 
    np.random.shuffle(index)  

    # 인덱스를 기준으로 trainX, trainF, trainY 셔플
    return x[index], f[index], y[index], i[index]

class saveModel:
    def __init__(self, config, run_dir: str):
        self.config = config
        self.run_dir = run_dir

    def save_model(self, model, sx, sf, sy):
    
        target = getattr(self.config, "target", "gn")

        # 0) run_dir이 폴더인지 보장 
        if os.path.exists(self.run_dir) and not os.path.isdir(self.run_dir):
            # 같은 이름의 파일이 있으면 지우거나 이름 바꿔야 함
            raise RuntimeError(f"[SaveModel] run_dir exists but is not a directory: {self.run_dir}")
        
        os.makedirs(self.run_dir, exist_ok=True)

        models_dir = os.path.join(self.run_dir, "models")
        os.makedirs(models_dir, exist_ok=True)

        weights_path = os.path.join(models_dir, f"model_{target}.weights.h5")
        scaler_path  = os.path.join(models_dir, f"scaler_{target}.pkl")

        # 1) weights만 저장 (커스텀 모델 직렬화 문제 회피)
        model.save_weights(weights_path)

        # 2) scaler 저장
        with open(scaler_path, "wb") as f:
            pickle.dump({"sx": sx, "sf": sf, "sy": sy}, f)

        return {"weights_path": weights_path, "scaler_path": scaler_path}

    def fit(self, model, train_ts, valid_ts):
        trainX, trainF, trainY, trainI = train_ts
        validX, validF, validY, validI = valid_ts

        callbacks = []

        # 로그 폴더
        logs_dir = os.path.join(self.run_dir, "logs")
        os.makedirs(logs_dir, exist_ok=True)

        # Train 과정을 csv로 남기는 callback (sn_code 방식)
        # train_info의 train_sdate를 쓰려면 fit 이후라서,
        # 여기서는 현재시간을 한 번 만들어 사용
        run_ts = os.path.basename(self.run_dir)
        use_model = getattr(self.config, "use_model", "model")
        csv_path = os.path.join(logs_dir, f"training_log_{run_ts}.csv")
        callbacks.append(CSVLogger(csv_path, append=False))

        # EarlyStopping
        if getattr(self.config, "use_early_stop", True) and getattr(self.config, "early_stop", 0) and self.config.early_stop > 0:
            callbacks.append(EarlyStopping(
                monitor=getattr(self.config, "early_stop_metric", "val_loss"),
                patience=self.config.early_stop,
                restore_best_weights=True
            ))

        # ModelCheckpoint (weights-only)
        best_w_path = os.path.join(self.run_dir, "models", f"best_{self.config.target}.weights.h5")
        if getattr(self.config, "use_checkpoint", True):
            callbacks.append(tf.keras.callbacks.ModelCheckpoint(
                filepath=best_w_path,
                monitor=getattr(self.config, "checkpoint_monitor", "val_loss"),
                save_best_only=True,
                save_weights_only=True,
                verbose=1,
            ))

        print('[ Training is starting. ] ') 
        start = datetime.now()

        # 셔플
        trainset_shuffle = True

        if trainset_shuffle:
            trainX, trainF, trainY, trainI = shuffle_dataset(trainX, trainF, trainY, trainI)

        if getattr(self.config, "use_sample_weight", False):
            sw = make_sample_weight(trainY, threshold=0.75, weight=3.0)
            hist = model.fit(
                [trainX, trainF], trainY,
                epochs=self.config.epochs,
                batch_size=self.config.batch,
                validation_data=([validX, validF], validY),
                callbacks=callbacks,
                sample_weight=sw
            )
        else:
            hist = model.fit(
                [trainX, trainF], trainY,
                epochs=self.config.epochs,
                batch_size=self.config.batch,
                validation_data=([validX, validF], validY),
                callbacks=callbacks
            )

        end = datetime.now()
        print('[ Training is finished. ] ') 

        #duration
        diff_time = end - start
        total_seconds = int(diff_time.total_seconds())
        hours, remainder = divmod(total_seconds, 3600)
        minutes, seconds = divmod(remainder, 60)
        print(f'{hours:02d}:{minutes:02d}:{seconds:02d}')

        best_epoch = int(np.argmin(hist.history["val_loss"]) + 1)
        train_info = {
            "train_sdate": start.strftime("%Y%m%d_%H%M%S"),
            "train_edate": end.strftime("%Y%m%d_%H%M%S"),
            "best_epoch": best_epoch,
            "final_loss": float(hist.history["loss"][-1]),
            "final_val_loss": float(hist.history["val_loss"][-1]),
        }

        if os.path.exists(best_w_path):
            model.load_weights(best_w_path)
            print("[INFO] loaded best weights:", best_w_path)

        return hist, train_info, model

    def evaluate(self, model, datasets: dict, isBatch: bool = True, sy=None):

        # scalerY 로드
        if sy is None:
            raise ValueError("Please pass sy to evaluate() (sn_code style).")

        results = {}
        pred_batch = int(getattr(self.config, "pred_batch", 100))
        eval_batch = int(getattr(self.config, "batch", 64))

        for split_name, ts in datasets.items():
            X, F, Y, I = ts  # (N, seq, xdim), (N, fc, fdim), (N, step, ydim), (N,)

            # loss (scaled)
            try:
                loss = float(model.evaluate([X, F], Y, batch_size=eval_batch, verbose=0))
            except Exception:
                loss = float("nan")

            # predict (scaled)
            if isBatch:
                pred = model.predict([X, F], batch_size=pred_batch, verbose=0)
            else:
                pred = model.predict([X, F], batch_size=1, verbose=0)

            # inverse scale (N,T,C) -> (N*T,C)
            C = Y.shape[-1]
            pred_2d = pred.reshape(-1, C)
            real_2d = Y.reshape(-1, C)

            pred_org = sy.inverse_transform(pred_2d)
            real_org = sy.inverse_transform(real_2d)

            # sn_code와 동일 metric 계산 
            metrics = process_metric(real_org, pred_org)  # {'mae','mape','rmse','r2','cr2','qer'} 등

            results[split_name] = {"loss": loss, **metrics}

        return results