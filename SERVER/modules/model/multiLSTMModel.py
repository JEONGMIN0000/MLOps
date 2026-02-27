# import numpy as np
# import tensorflow as tf
# from tensorflow.keras import Model
# from tensorflow.keras.layers import LSTM, Dense, Input, concatenate, Reshape
# from tensorflow.keras.optimizers import Adam
# from tensorflow.keras import initializers
import numpy as np
import tensorflow as tf

Model = tf.keras.Model
LSTM = tf.keras.layers.LSTM
Dense = tf.keras.layers.Dense
Input = tf.keras.layers.Input
LeakyReLU = tf.keras.layers.LeakyReLU
concatenate = tf.keras.layers.concatenate
Reshape = tf.keras.layers.Reshape
Adam = tf.keras.optimizers.Adam
initializers = tf.keras.initializers

class multiLSTMModel(Model):

    def __init__(self, 
                smoothing_type,
                moving_avg_win_size,
                feedback_win_size,
                proc_v_init,
                meas_v_init,
                rf_units, fc_units,
                num_layers, num_p_layer,
                v_num_x, v_num_f, v_num_y,
                v_step, v_fc_step=None, 
                **kwargs):

        super().__init__(**kwargs)

        # config 값 직접 저장
        self.smoothing_type = smoothing_type
        self.window_size = moving_avg_win_size
        self.prev_steps = feedback_win_size
        self.proc_v_init = proc_v_init
        self.meas_v_init = meas_v_init

        self.step = v_step
        self.fc_horizon = v_fc_step or v_step
        self.num_y = v_num_y
        self.num_layers = num_layers
        self.num_p_layer = num_p_layer 

        # LSTM layers
        self.rf_lstm_layers1 = [LSTM(rf_units, return_state=True, return_sequences=True)
                                for _ in range(num_layers)]
        self.fc_lstm_layers1 = [LSTM(fc_units, return_state=True, return_sequences=True)
                                for _ in range(num_layers)]

        # Dense layers 
        self.dense_current = [
            tf.keras.Sequential([
                tf.keras.layers.Dense(num_p_layer * 8),
                tf.keras.layers.LeakyReLU(alpha=0.3),
            ])
            for _ in range(num_layers)
        ]
        self.dense_prev = [None] + [Dense(num_p_layer * 8, activation='tanh') for _ in range(1, num_layers)]
        self.dense_result = [
            tf.keras.Sequential([
                tf.keras.layers.Dense(num_p_layer),
                tf.keras.layers.LeakyReLU(alpha=0.3),
            ])
            for _ in range(num_layers)
        ]

        # Reshape the final output (Ensure total size matches)
        self.reshape_result = Reshape((v_step, v_num_y))

        
        # Smoothing trainable flags (지점별 대응)
        use_wma = (self.smoothing_type == 1)
        use_exp = (self.smoothing_type == 2)
        use_kal_trainable = (self.smoothing_type == 4)

        # ---------------------------------------
        # Kalman Filter Variables (Q, R) Q (Process variance), R (Measurement variance)
        # ---------------------------------------
        self.process_variance = self.add_weight(
            shape=(),
            initializer=initializers.Constant(self.proc_v_init),
            trainable=use_kal_trainable,   # 4번일 때만 학습
            name='process_variance',
            constraint=tf.keras.constraints.NonNeg()  # Q: Process variance
        )

        self.measurement_variance = self.add_weight(
            shape=(),
            initializer=initializers.Constant(self.meas_v_init),
            trainable=use_kal_trainable,   # 4번일 때만 학습
            name='measurement_variance',
            constraint=tf.keras.constraints.NonNeg() # R: Measurement variance
        )

        # ---------------------------------------
        # Exponential smoothing (alpha)
        # ---------------------------------------
        self.alpha = self.add_weight(
            shape=(),
            initializer=tf.keras.initializers.Constant(1.0),
            constraint=tf.keras.constraints.MinMaxNorm(min_value=0.0, max_value=1.0, axis=None),
            trainable=use_exp,  # 2번일 때만 학습
            name='smoothing_alpha'
        )

        # ---------------------------------------
        # WMA 가중치
        # ---------------------------------------
        self.wma_weights = self.add_weight(
            shape=(self.window_size,),
            initializer=tf.keras.initializers.Constant(
                np.arange(1, self.window_size + 1) /
                np.sum(np.arange(1, self.window_size + 1))
            ),
            trainable=use_wma,  # 1번일 때만 학습
            name='wma_weights'
        )

    # 직렬화 가능한 config 제공
    def get_config(self):
        base = super().get_config()
        base.update({
            "smoothing_type": self.smoothing_type,
            "moving_avg_win_size": self.window_size,
            "feedback_win_size": self.prev_steps,
            "proc_v_init": self.proc_v_init,
            "meas_v_init": self.meas_v_init,
            "rf_units": int(self.rf_lstm_layers1[0].units) if self.rf_lstm_layers1 else 0,
            "fc_units": int(self.fc_lstm_layers1[0].units) if self.fc_lstm_layers1 else 0,
            "num_layers": self.num_layers,
            "num_p_layer": self.num_p_layer,
            "v_num_x": self.v_num_x,
            "v_num_f": self.v_num_f,
            "v_num_y": self.num_y,
            "v_step": self.step,
            "v_fc_step": self.fc_horizon,
        })
        return base
    
    @classmethod
    def from_config(cls, config):
        # config는 get_config에서 만든 dict가 들어옴
        return cls(**config)

    def call(self, inputs):

        input1, input2 = inputs
        outputs = []

        fc_step = self.fc_horizon // self.num_layers

        # Initial states for LSTM
        h_rf, c_rf = None, None
        h_fc, c_fc = None, None
        prev_steps_buffer = [] # 이전 스텝들을 저장할 리스트

        # 실제 예보 길이 (동적)
        T_f = tf.shape(input2)[1]

        for i in range(self.num_layers):

            # 관측 LSTM
            if i == 0:
                x1, h_rf, c_rf = self.rf_lstm_layers1[i](input1)
            else:
                x1, h_rf, c_rf = self.rf_lstm_layers1[i](
                    input1, initial_state=[h_rf, c_rf]
                )

            # 이 layer가 사용할 예보 길이 (72step 내에서 점점 늘어나도록)
            this_fc_len = tf.minimum(fc_step * (i + 1), T_f)

            if i == 0:
                x2, h_fc, c_fc = self.fc_lstm_layers1[i](
                    input2[:, :this_fc_len, :]
                )
            else:
                x2, h_fc, c_fc = self.fc_lstm_layers1[i](
                    input2[:, :this_fc_len, :],
                    initial_state=[h_fc, c_fc]
                )

            x = concatenate([x1[:, -1], x2[:, -1]], axis=1)
            # Dense layer
            x = self.dense_current[i](x)

            # 이전 스텝의 정보들을 가져오기
            if len(prev_steps_buffer) > 0 and self.dense_prev[i] is not None:
                prev_steps_to_use = concatenate(prev_steps_buffer, axis=1)
                prev_steps_to_use = self.dense_prev[i](prev_steps_to_use)
                prev_steps_buffer.append(x)
                x = concatenate([x, prev_steps_to_use], axis=1)
            else:
                prev_steps_buffer.append(x)

            x = self.dense_result[i](x)
            outputs.append(x)

            # prev_step 리스트에 현재 스텝 추가
            # 버퍼가 self.prev_steps 이상이면 오래된 값을 제거
            if len(prev_steps_buffer) > self.prev_steps:
                prev_steps_buffer.pop(0)

        # Concatenate all outputs
        result = concatenate(outputs, axis=1)

        # Modify reshape to ensure correct dimensions
        result = self.reshape_result(result)

        # smoothing (self 기반)

        # 1. WMA ( 이동평균으로 step간 Data 평활화 )
        if self.smoothing_type == 1:

            normalized_weights = self.wma_weights / tf.reduce_sum(self.wma_weights)
            wma_results = []

            for t in range(self.window_size - 1, result.shape[1]):
                window = result[:, t - self.window_size + 1:t + 1, :]  # Current window
                wma = tf.reduce_sum(window * normalized_weights[:, tf.newaxis], axis=1)  # WMA 계산
                wma_results.append(wma)

            # WMA 결과를 tensor로 변환
            wma_results = tf.stack(wma_results, axis=1)

            # 원래 데이터와 WMA 결합 (앞의 window_size - 1 만큼은 원본 데이터 사용)
            result = tf.concat(
                [result[:, :self.window_size - 1, :], wma_results],
                axis=1
            )

        # 2. Exponential Smoothing 
        elif self.smoothing_type == 2:

            smoothed = []
            last = result[:, 0, :]
            smoothed.append(last)

            for t in range(1, result.shape[1]):
                last = self.alpha * result[:, t, :] + (1 - self.alpha) * last
                smoothed.append(last)

            result = tf.stack(smoothed, axis=1)

        # 3. Kalman filtering ( fixed )
            # Q: Process variance : 시스템 자체의 잡음 또는 모델이 설명하지 못하는 불확실성 표현 
            # range : 0 ~ 1 이상 
            # 안정된 시스템 or 데이터가 매우 매끄러운 경우 : 작은 값 (예: 1e-5에서 1e-2) 사용
            # 예측불헌 시스템 or 데이터가 급격한 변화가 잦은 경우 : 상대적으로 큰 값 (예: 1e-1에서 1) 사용
            # R: Measurement variance : 모델이 예측값을 얼마나 신뢰할지 조정하는 역할
            # Range : 1e-5 ~ 1e-1 
            # 관측값(이전 예측) 이 매우 정확 : 작은 값 (예: 1e-4 이하) 사용
            # 관측값(이전 예측) 에 잡음이 많이 포함된 경우 : 상대적으로 큰 값 (예: 1e-2에서 1e-1) 사용
        elif self.smoothing_type == 3:

            process_variance = 1e-4
            measurement_variance = 1e-3

            estimated_variance = tf.ones_like(result[:, 0, :])
            state_estimate = result[:, 0, :]
            smoothed = [state_estimate]

            for t in range(1, result.shape[1]):
                predicted_state = state_estimate
                predicted_variance = estimated_variance + process_variance
                kalman_gain = predicted_variance / (predicted_variance + measurement_variance)
                state_estimate = predicted_state + kalman_gain * (
                        result[:, t, :] - predicted_state)
                estimated_variance = (1 - kalman_gain) * predicted_variance
                smoothed.append(state_estimate)

            result = tf.stack(smoothed, axis=1)

        # 4. Kalman filtering ( trainable )
        elif self.smoothing_type == 4:

            estimated_variance = tf.ones_like(result[:, 0, :]) # P: Estimated error in prediction
            state_estimate = result[:, 0, :] # Initial state estimate
            smoothed = [state_estimate] 

            # Iterate through the sequence and apply the Kalman Filter
            for t in range(1, result.shape[1]):
                # Predict step
                predicted_state = state_estimate # A * state_estimate (A=1 in simple case)
                predicted_variance = estimated_variance + self.process_variance # P = P + Q
                
                # Update step
                kalman_gain = predicted_variance / (
                        predicted_variance + self.measurement_variance) # K = P / (P + R)
                state_estimate = predicted_state + kalman_gain * (
                        result[:, t, :] - predicted_state) # x = x' + K * (z - x')
                estimated_variance = (1 - kalman_gain) * predicted_variance # P = (1 - K) * P
                smoothed.append(state_estimate)

            # Stack the results back into a single tensor
            result = tf.stack(smoothed, axis=1)

        return result
    

def build_model(config, x_cols, f_cols, y_cols):

    v_step = config.predict_length
    v_fc_step = int(getattr(config, "model_fc_step", 72))  # sn_code: build 시 v_fc_step=72

    v_num_x = len(x_cols)
    v_num_f = len(f_cols)
    v_num_y = len(y_cols)

    num_layers = config.num_of_layer
    total_pred = v_step * v_num_y
    num_p_layer = total_pred // num_layers

    rf_units, fc_units = config.num_of_cells

    # 기존 config 객체를 넘기지 않고, 값만 넘김 
    smoothing_type = int(config.smoothing_type)
    moving_avg_win_size = int(config.moving_avg_win_size)
    feedback_win_size = int(config.feedback_win_size)
    proc_v_init = float(getattr(config, "proc_v_init", 1e-3))
    meas_v_init = float(getattr(config, "meas_v_init", 1e-2))

    model = multiLSTMModel(
        smoothing_type, 
        moving_avg_win_size, 
        feedback_win_size, 
        proc_v_init, 
        meas_v_init,
        rf_units, fc_units,
        num_layers, num_p_layer,
        v_num_x, v_num_f, v_num_y,
        v_step, v_fc_step
    )

    input1 = Input(shape=(None, v_num_x), name="input_1")
    input2 = Input(shape=(None, v_num_f), name="input_2")

    output = model([input1, input2])

    return Model(inputs=[input1, input2], outputs=output)


def compile_model(model, config):
    opt = Adam(learning_rate=0.01) # 기존 Parallel 코드
    # opt = Adam(learning_rate=config.lr) # config에 맞게
    model.compile(loss=config.loss, optimizer=opt)
    return model