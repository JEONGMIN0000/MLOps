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
                  <span class="" style="text-align: left; width: 100%">
                    {{ dataset?.name }}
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
              {{ curretTraining.isRunning ? "학습 중단" : "학습 시작" }}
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
                v-for="log in curretTraining?.log"
                :key="log"
              >
                <span class="training-log-item-text">
                  {{ log }}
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
              <div class="box-item-value">{{ curretTraining.result?.r2 }}</div>
            </div>
            <div class="box-item">
              <div class="box-item-title">MSE</div>
              <div class="box-item-value">{{ curretTraining.result?.mse }}</div>
            </div>
          </div>
          <div class="box-row">
            <div class="box-item">
              <div class="box-item-title">MAE</div>
              <div class="box-item-value">
                <span class="box-item-value-text">
                  {{ curretTraining.result?.mse }}
                </span>
              </div>
            </div>
            <div class="box-item">
              <div class="box-item-title">RMSE</div>
              <div class="box-item-value">
                <span class="box-item-value-text">
                  {{ curretTraining.result?.rmse }}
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
          <button class="footer-button" type="button" @click="checkTestResult">
            Test 결과 확인
          </button>
        </div>
      </div>
    </div>
    <div
      class="modal-overlay"
      v-if="isTestResultModalOpen"
      @click="closeTestResultModal"
    >
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Test 결과</h2>
        </div>
        <div class="modal-body">
          <div v-if="!curretTraining?.testResults">
            <div class="box-item">
              <span>Test 결과가 없습니다.</span>
            </div>
          </div>
          <div v-for="(testResult, index) in curretTraining?.testResults" :key="index">
            <ModelSimulationGraph
              :seriesData="testResult?.seriesData"
              :metrics="testResult?.metrics"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getAxios, postAxios } from "@/config/api";
import ModelSimulationGraph from "@/components/ModelSimulationGraph.vue";
export default {
  name: "TrainingPage",
  components: {
    ModelSimulationGraph,
  },
  props: {
    dataset: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      defaultInputColumns: [
        { name: "대화교(세종시) 수위", type: "int" },
        { name: "궁내교(성남시) 수위", type: "float" },
        { name: "대곡교(서울시) 수위", type: "string" },
      ],
      defaultOutputColumn: { name: "", type: "" },
      trainRatio: {
        train: 0,
        validation: 0,
        test: 0,
      },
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
      curretTraining: {
        id: -1,
        status: "idle",
        log: [],
        isRunning: false,
        isCompleted: false,
        metric: {
          loss: [],
          val_loss: [],
          mae: [],
          mse: [],
          rmse: [],
          r2: [],
        },
        result: {
          r2: 0,
          mse: 0,
          mae: 0,  
          rmse: 0,
        },
        testResults: [
          {
            id: -1,
            metrics: {
              r2: 0,
              mse: 0,
              mae: 0,
              rmse: 0,
            },
            seriesData: {
              time: [],
              prediction: [],
              actual: [],
            },
          },
        ],
      },
      isTestResultModalOpen: false,
    };
  },
  computed: {
    inputColumns() {
      return this.dataset?.inputColumns?.length ? this.dataset.inputColumns : this.defaultInputColumns;
    },
    outputColumn() {
      return this.dataset?.outputColumn?.name ? this.dataset.outputColumn : this.defaultOutputColumn;
    },
    trainStatus() {
      if (this.curretTraining.isRunning) return "학습 중";
      if (this.curretTraining.isCompleted) return "학습 완료";
      return "대기";
    },
  },
  mounted() {
  },
  beforeUnmount() {
  },
  methods: {
    startTraining() {
      if (this.curretTraining.isRunning) {
        if (confirm("학습을 중단하시겠습니까?")) {
          this.stopTraining();
        }
        return;
      }
      postAxios("/trains/start", {
        datasetId: this.dataset.id,
        trainSettings: this.trainSettings,
      })
        .then((data) => {
          console.log(data);
          if (data.code === "success") {
            this.curretTraining.id = data.data.id;
            this.curretTraining.isRunning = true;
            this.curretTraining.isCompleted = false;
            this.setTrainingRefreshInterval();
          } else {
            console.error("학습 시작 실패", data.data);
            alert(`학습 시작 실패: ${data}`);
          }
        })
        .catch((error) => {
          alert(`오류로 인해 학습 시작 실패: ${error}`);
        });
    },
    stopTraining() {
      postAxios(`/trains/stop/${this.curretTraining.id}`)
        .then((data) => {
          console.log(data);
          if (data.code === "success") {
            this.curretTraining.isRunning = false;
            this.curretTraining.isCompleted = false;
            clearInterval(this.intervalId);
            this.intervalId = null;
          } else {
            alert(`학습 중단 실패: ${data}`);
          }
        })
        .catch((error) => {
          alert(`오류로 인해 학습 중단 실패: ${error}`);
        });
    },
    resetTraining() {
      this.curretTraining.log = [];
      this.curretTraining.isRunning = false;
      this.curretTraining.isCompleted = false;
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
        if (this.curretTraining.isRunning) {
          await this.refreshTraining();
        } else {
          clearInterval(this.intervalId);
        }
      }, 1000);
    },
    async refreshTraining() {
      await this.getTrainLogList();
      await this.getTrainMetric();
      await this.getTrainStatus();
      this.saveTraining();
    },
    // 학습이 끝난 시점에서의 처리
    trainEndHandler() {
      this.curretTraining.isRunning = false;
      this.curretTraining.isCompleted = true;
      this.saveTraining();
      clearInterval(this.intervalId);
      this.intervalId = null;
      this.getTestResults();
    },
    // 학습 로그 조회 (백엔드는 로그 파일 내용 그대로 반환. string / string[] / { id, message }[] 모두 허용)
    async getTrainLogList() {
      const data = await getAxios(`/trains/log/${this.curretTraining.id}`);
      if (Array.isArray(data.data)) {
        this.curretTraining.log = data.data;
      } else if (typeof data.data === "string") {
        this.curretTraining.log = data.data.split("\n").filter(Boolean);
      } else {
        this.curretTraining.log = [];
      }
    },
    // 학습 상태 조회
    async getTrainStatus() {
      const data = await getAxios(`/trains/status/${this.curretTraining.id}`);
      this.curretTraining.status = data;
      if (data === "completed") {
        this.trainEndHandler();
      }
    },
    // 학습 메트릭 조회
    async getTrainMetric() {
      const data = await getAxios(`/trains/metric/${this.curretTraining.id}`);
      this.curretTraining.metric = data;
    },
    async getTestResults() {
      const data = await getAxios(`/trains/test/${this.curretTraining.id}`)
        .then((response) => {
          if (response.code === "success") {
            console.log(response.data);
            return response.data;
          } else {
            console.error("Test 결과 조회 실패", response.data);
            return [];
          }
        })
        .catch((error) => {
          console.error("Test 결과 조회 실패", error);
          return [];
        });
      this.curretTraining.testResults = data.map((item, index) => ({
        id: index,
        metrics: item.metrics,
        seriesData: item.seriesData,
      }));
    },
    loadTraining() {
      const training = localStorage.getItem("training");
      if (training) {
        try {
          this.curretTraining = JSON.parse(training);
        } catch (error) {
          this.curretTraining = {
            id: -1,
            datasetId: -1,
            isRunning: false,
            isCompleted: false,
            intervalId: null,
            status: "idle",
            log: [],
            metric: {
              loss: [],
              val_loss: [],
              mae: [],
              mse: [],
              rmse: [],
              r2: [],
            },
            result: {
              r2: 0,
              mse: 0,
              mae: 0,
              rmse: 0,
            },
            testResults: [],
          };
        }
      }
    },
    saveTraining() {
      localStorage.setItem("training", JSON.stringify(this.curretTraining));
    },
    checkTestResult() {
      this.isTestResultModalOpen = true;
      this.getTestResults();
    },
    closeTestResultModal() {
      this.isTestResultModalOpen = false;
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

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 999;
}
.modal-content {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: #fff;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid #ccc;
}
.modal-header h2 {
  margin: 0;
}
.modal-header button {
  padding: 5px 10px;
  background-color: #3c54ac;
  color: #fff;
}
.modal-header button:hover {
  background-color: #2c3e8f;
}
.modal-header button:active {
  background-color: #1c2e7f;
}
.modal-header button:focus {
  outline: none;
}
.modal-header button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.modal-header button:disabled:hover {
  background-color: #3c54ac;
}

.modal-body {
  min-width: 300px;
  min-height: 300px;
  padding: 10px;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 10px;
  z-index: 1000;
  max-height: 800px;
  overflow-y: auto;
}

@media (max-width: 1200px) {
  .content-container {
    flex-direction: column;
  }
}
</style>
