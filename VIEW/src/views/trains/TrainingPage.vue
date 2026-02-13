<template>
  <div class="content-container">
    <div class="left-content">
      <div class="content-card">
        <div class="content-row">
          <div class="box-panel">
            <div class="box-row">
              <div class="box-item">
                <div class="box-item-title">데이터셋 이름</div>
                <div class="box-item-value">
                  <span class="box-item-value-text">
                    {{ datasetName }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="content-row">
          <div class="content-title">학습 파라미터</div>
          <div class="box-panel">
            <div class="box-row">
              <div class="box-item">
                <div class="box-item-title">Epochs</div>
                <div class="box-item-value">
                  <input
                    type="number"
                    v-model="trainSettings.epochs"
                    min="1"
                    max="1000"
                    step="1"
                  />
                </div>
              </div>
              <div class="box-item">
                <div class="box-item-title">Batch Size</div>
                <div class="box-item-value">
                  <input
                    type="number"
                    v-model="trainSettings.batchSize"
                    min="1"
                    max="1000"
                    step="1"
                  />
                </div>
              </div>
            </div>
            <div class="box-row">
              <div class="box-item">
                <div class="box-item-title">손실함수</div>
                <div class="box-item-value">
                  <select v-model="trainSettings.lossFunction">
                    <option value="mse">mse</option>
                    <option value="mae">mae</option>
                    <option value="rmse">rmse</option>
                  </select>
                </div>
              </div>
              <div class="box-item">
                <div class="box-item-title">옵티마이저</div>
                <div class="box-item-value">
                  <select v-model="trainSettings.optimizer">
                    <option value="adam">adam</option>
                    <option value="sgd">sgd</option>
                    <option value="rmsprop">rmsprop</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="box-row">
              <div class="box-item">
                <div class="box-item-title">학습률</div>
                <div class="box-item-value">
                  <input
                    type="number"
                    v-model="trainSettings.learningRate"
                    min="0.000001"
                    max="1"
                    step="0.000001"
                  />
                </div>
              </div>
              <div class="box-item">
                <div class="box-item-title">Sequence Length</div>
                <div class="box-item-value">
                  <input
                    type="number"
                    v-model="trainSettings.sequenceLength"
                    min="1"
                    max="1000"
                    step="1"
                  />
                </div>
              </div>
            </div>
            <div class="box-row">
              <div class="box-item">
                <div class="box-item-title">Early Stopping</div>
                <div class="box-item-value">
                  <select v-model="trainSettings.earlyStopping">
                    <option value="true">true</option>
                    <option value="false">false</option>
                  </select>
                </div>
              </div>
              <div class="box-item">
                <div class="box-item-title">Predict Length</div>
                <div class="box-item-value">
                  <input
                    type="number"
                    v-model="trainSettings.predictLength"
                    min="1"
                    max="1000"
                    step="1"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="content-row">
          <div class="content-title">입력 컬럼 설정</div>
          <div class="box-panel">
            <div class="box-row">
              <div class="flex-row-col">
                <div
                  class="input-column-item"
                  v-for="column in inputColumns"
                  :key="column.name"
                >
                  <label>
                    <input
                      type="checkbox"
                      name="inputColumns"
                      :value="column.name"
                      v-model="trainSettings.inputColumns"
                    />
                    {{ column.name }}
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="content-row">
          <div class="content-title">출력 컬럼</div>
          <div class="box-row">
            <div class="box-item">
              <div class="box-item-title">출력 컬럼</div>
              <div class="box-item-value">
                <span class="box-item-value-text">
                  {{ outputColumn.name }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="content-row">
          <div class="content-title">학습비율</div>
          <div class="box-row">
            <div class="box-item">
              <div class="box-item-title">train</div>
              <div class="box-item-value">
                <span class="box-item-value-text">
                  {{ trainRatio?.train }}
                </span>
              </div>
            </div>
          </div>
          <div class="box-row">
            <div class="box-item">
              <div class="box-item-title">validation</div>
              <div class="box-item-value">
                <span class="box-item-value-text">
                  {{ trainRatio?.validation }}
                </span>
              </div>
            </div>
          </div>
          <div class="box-row">
            <div class="box-item">
              <div class="box-item-title">test</div>
              <div class="box-item-value">
                <span class="box-item-value-text">
                  {{ trainRatio?.test }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="content-row">
          <div class="box-item">
            <button class="footer-button" type="button" @click="startTraining">
              {{ isRunning ? "학습 중단" : "학습 시작" }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="right-content">
      <div class="content-card">
        <div class="content-title">진행상태</div>
        <div class="content-value">
          <span class="content-value-text">
            {{ trainStatus }}
          </span>
        </div>
      </div>
      <div class="content-card">
        <div class="content-title">학습로그</div>
        <div class="box-panel">
          <div class="box-item">
            <div class="training-log-list">
              <div
                class="training-log-item"
                v-for="log in trainLogList"
                :key="log.id"
              >
                <span class="training-log-item-text">
                  {{ log.message }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="content-card">
        <div class="content-title">학습결과</div>
        <div class="box-panel">
          <div class="box-row">
            <div class="box-item">
              <div class="box-item-title">R2 Score</div>
              <div class="box-item-value">{{ trainResult?.r2 }}</div>
            </div>
            <div class="box-item">
              <div class="box-item-title">MSE</div>
              <div class="box-item-value">{{ trainResult?.mse }}</div>
            </div>
          </div>
          <div class="box-row">
            <div class="box-item">
              <div class="box-item-title">MAE</div>
              <div class="box-item-value">
                <span class="box-item-value-text">
                  {{ trainResult?.mse }}
                </span>
              </div>
            </div>
            <div class="box-item">
              <div class="box-item-title">RMSE</div>
              <div class="box-item-value">
                <span class="box-item-value-text">
                  {{ trainResult?.rmse }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="content-card">
        <div class="content-title">학습 메트릭</div>
        <div class="content-value">
          <div class="metric-item">
            <!-- 여기에 메트릭들의 value를 차트로 표시 -->
          </div>
        </div>
      </div>
      <div class="content-card">
        <div class="content-value">
            <button class="footer-button" type="button" :disabled="!isCompleted" @click="checkTestResult">Test 결과 확인</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getAxios, postAxios } from "@/assets/js/mlops";
export default {
  name: "TrainingPage",
  props: {
    id: {
      type: Number,
      default: -1,
    },
    datasetName: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      inputColumns: [
        { name: "대화교(세종시) 수위", type: "int" },
        { name: "궁내교(성남시) 수위", type: "float" },
        { name: "대곡교(서울시) 수위", type: "string" },
        { name: "대화교(세종시) 온도", type: "int" },
        { name: "궁내교(성남시) 온도", type: "float" },
        { name: "대곡교(서울시) 온도", type: "string" },
      ],
      outputColumn: { name: "", type: "" },
      trainRatio: {
        train: 0,
        validation: 0,
        test: 0,
      },
      trainLogList: [
        {
          id: 1,
          message: "학습 시작",
        },
        {
          id: 3,
          message: "학습 완료",
        },
      ],
      isRunning: false,
      isCompleted: false,
      intervalId: null,
      trainSettings: {
        epochs: 500,
        batchSize: 100,
        lossFunction: "mse",
        optimizer: "adam",
        learningRate: 0.001,
        sequenceLength: 10,
        earlyStopping: true,
        predictLength: 10,
        inputColumns: [],
      },
      trainResult: {
        r2: 0,
        mse: 0,
        mae: 0,
        rmse: 0,
      },
    };
  },
  mounted() {
    this.loadTraining();
  },
  beforeUnmount() {
    this.saveTraining();
  },
  methods: {
    startTraining() {
      if (this.isRunning) {
        if(confirm("학습을 중단하시겠습니까?")) {
          this.stopTraining();
        }
      }
      postAxios("/trains/start", {
        datasetId: this.id,
        trainSettings: this.trainSettings,
      })
        .then((response) => {
          console.log(response);
          this.trainSettings.id = response.id;
          this.isRunning = true;
          this.isCompleted = false;
          this.setTrainingRefreshInterval();
        })
        .catch((error) => {
          console.error("학습 시작 실패", error);
        });
    },
    resetTraining() {
      this.trainLogList = [];
      this.isRunning = false;
      this.isCompleted = false;
      if (this.intervalId) {
        clearInterval(this.intervalId);
      }
      this.intervalId = null;
    },
    setTrainingRefreshInterval() {
      if (this.intervalId) {
        clearInterval(this.intervalId);
      }
      this.intervalId = setInterval(async () => {
        if (this.isRunning) {
          await this.refreshTraining();
        } else {
          clearInterval(this.intervalId);
        }
      }, 1000);
    },
    async refreshTraining() {
      await this.getTrainLogList();
      await this.getTrainStatus();
      await this.getTrainMetric();
    },
    // 학습 로그 조회
    async getTrainLogList() {
      const data = await getAxios(`/trains/log/${this.training.id}`);
      this.trainLogList = data;
    },
    // 학습 상태 조회
    async getTrainStatus() {
      const data = await getAxios(`/trains/status/${this.training.id}`);
      this.training.status = data;
    },
    // 학습 메트릭 조회
    async getTrainMetric() {
      const data = await getAxios(`/trains/metric/${this.training.id}`);
      this.trainMetric = data;
    },
    loadTraining() {
      const training = localStorage.getItem("training");
      if (training) {
        try {
            this.training = JSON.parse(training);
        } catch (error) {
            this.training = {
                id: -1,
                datasetId: -1,
                isRunning: false,
                isCompleted: false,
                intervalId: null,
                status: "idle",
            };
        }
      }
    },
    saveTraining() {
      localStorage.setItem("training", JSON.stringify(this.training));
    },
  },
};
</script>

<style scoped>
.content-container {
  display: flex;
  flex-direction: row;
  gap: 10px;
  width: 100%;
  max-width: 100%;
}
.left-content {
  min-width: calc(50% - 10px);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.right-content {
  min-width: calc(50% - 10px);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.content-card {
  display: flex;
  flex-direction: column;
  border: 1px solid #000;
}

.content-row {
  display: flex;
  flex-direction: row;
  gap: 10px;
  padding: 5px;
  justify-content: center;
  align-items: center;
}
.content-title {
  width: 100px;
  text-align: center;
}
.box-panel {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
}
.box-row {
  flex-grow: 1;
  display: flex;
  flex-direction: row;
  gap: 10px;
  height: 40px;
  align-items: center;
}
.box-item {
  flex: 1;
  display: flex;
  gap: 5px;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  height: 100%;
}
.box-item-title {
  width: 100px;
  word-break: break-all;
}
.box-item-value {
  flex-grow: 1;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: row;
}
.box-item-value input,
.box-item-value select {
  width: 100%;
  color: #000;
  border: 1px solid #ccc;
  border-radius: 5px;
  font-size: 14px;
  height: 100%;
}

.box-item-value input {
  padding: 0px 10px;
}

.flex-row-col {
  width: 100%;
  flex-grow: 1;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 10px;
}
.footer-button {
  width: 100%;
  padding: 10px;
  height: 100%;
  background-color: #3c54ac;
  color: #fff;
  font-size: 1.2em;
  font-weight: 600;
}
.footer-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.training-log-list {
  width: 100%;
  text-align: left;
  overflow-y: auto;
  padding: 10px;
  max-height: 300px;
}

@media (max-width: 1200px) {
  .content-container {
    flex-direction: column;
  }
  .left-content {
    max-width: 100%;
  }
  .right-content {
  }
}
</style>
