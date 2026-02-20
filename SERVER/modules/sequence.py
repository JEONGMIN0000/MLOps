import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
from typing import List, Tuple, Dict

def fit_scalers(train_dfs: List[pd.DataFrame], x_cols, f_cols, y_cols):
    sx, sf, sy = MinMaxScaler(), MinMaxScaler(), MinMaxScaler()
    for df in train_dfs:
        sx.partial_fit(df[x_cols].values)
        sf.partial_fit(df[f_cols].values)
        sy.partial_fit(df[y_cols].values)
    return sx, sf, sy

def apply_scalers(dfs: List[pd.DataFrame], sx, sf, sy, x_cols, f_cols, y_cols) -> List[pd.DataFrame]:
    out = []
    for df in dfs:
        df2 = df.copy()
        df2[x_cols] = sx.transform(df2[x_cols].values)
        df2[f_cols] = sf.transform(df2[f_cols].values)
        df2[y_cols] = sy.transform(df2[y_cols].values)
        out.append(df2)
    return out

def make_sequence_data(df_list: List[pd.DataFrame],
                        x_cols, f_cols, y_cols,
                        seq_length: int,
                        lead_time: int,
                        predict_length: int,
                        forecast_length: int = None):
    """
        X: [i : i+seq_length]
        F: [i+seq_length+lead_time : +forecast_length]
        Y: [i+seq_length+lead_time : +predict_length]
    """
    if forecast_length is None:
        forecast_length = predict_length  # 기존 호환

    dataX, dataF, dataY, dataI = [], [], [], []

    for event_idx, df in enumerate(df_list):
        n = len(df)

        # F는 forecast_length 만큼 필요, Y는 predict_length 만큼 필요
        max_i = n - seq_length - lead_time - max(forecast_length, predict_length) + 1
        if max_i <= 0:
            continue

        base = seq_length + lead_time

        for event_idx, df in enumerate(df_list):
            n = len(df)

            max_i = n - seq_length - lead_time - max(forecast_length, predict_length) + 1
            if max_i <= 0:
                continue

            base = seq_length + lead_time

            for i in range(max_i):
                x = df.iloc[i:i+seq_length][x_cols].to_numpy(dtype=np.float32)

                f_start = i + base
                f_end   = f_start + forecast_length
                y_start = i + base
                y_end   = y_start + predict_length

                f = df.iloc[f_start:f_end][f_cols].to_numpy(dtype=np.float32)
                y = df.iloc[y_start:y_end][y_cols].to_numpy(dtype=np.float32)

                # 혹시 데이터 부족으로 길이 안 맞으면 스킵
                if f.shape[0] != forecast_length or y.shape[0] != predict_length:
                    continue

                dataX.append(x)
                dataF.append(f)
                dataY.append(y)
                dataI.append(event_idx)

    return (
        np.asarray(dataX, dtype=np.float32),
        np.asarray(dataF, dtype=np.float32),
        np.asarray(dataY, dtype=np.float32),
        np.asarray(dataI, dtype=np.int32),
    )