<!-- TrainsMain: 데이터셋 선택 → 학습수행 → 검증 3단계, 하단 이전/다음 버튼 틀 -->
<template>
  <div class="mid">
    <div class="mid_content">
      <!-- 단계별 영역 (구체 내용은 추후 구현) -->
      <div v-show="step === 'dataset'" class="main-container dataset-step">
        <div class="dataset-list-panel">
          <div class="panel-title">데이터셋 리스트</div>
          <ul class="dataset-list">
            <li
              v-for="ds in datasetList"
              :key="ds.id"
              class="dataset-item"
              :class="{ active: selectedDatasetId === ds.id }"
              @click="selectedDatasetId = ds.id"
            >
              {{ ds.name ?? `데이터셋 ${ds.id}` }}
            </li>
          </ul>
        </div>
        <div class="split-lists-panel">
          <div class="split-list-block">
            <div class="panel-title">Train <span>{{ datasetSplitRatio.train }}%</span></div>
            <ul class="split-list">
              <li v-for="(item, idx) in datasetSplitItems.train" :key="idx" class="split-item">
                {{ item }}
              </li>
            </ul>
          </div>
          <div class="split-list-block">
            <div class="panel-title">Validation <span>{{ datasetSplitRatio.validation }}%</span></div>
            <ul class="split-list">
              <li v-for="(item, idx) in datasetSplitItems.validation" :key="idx" class="split-item">
                {{ item }}
              </li>
            </ul>
          </div>
          <div class="split-list-block">
            <div class="panel-title">Test <span>{{ datasetSplitRatio.test }}%</span></div>
            <ul class="split-list">
              <li v-for="(item, idx) in datasetSplitItems.test" :key="idx" class="split-item">
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div v-show="step === 'train'" class="main-container">
        학습수행
        <TrainingPage />
      </div>
      <div v-show="step === 'validate'" class="main-container">
        검증
        <ModelSimulationGraph :seriesData="seriesData" :metrics="metrics" />
      </div>

      <!-- 하단 단계 이동 버튼 (전환 가능할 때만 활성화) -->
      <div class="footer-container">
        <button class="footer-button" type="button" :disabled="!canGoPrev" @click="prevStep">
          이전
        </button>
        <button class="footer-button" type="button" :disabled="!canGoNext" @click="nextStep">
          다음
        </button>
      </div>
    </div>
  </div>
</template>
<script>
import { getAxios, postAxios } from "@/assets/js/mlops";
import TrainingPage from "./TrainingPage.vue";
import ModelSimulationGraph from "@/components/ModelSimulationGraph.vue";
export default {
  name: "TrainsMain",
  components: {
    TrainingPage,
    ModelSimulationGraph,
  },
  data() {
    return {
      step: "dataset", // 'dataset' | 'train' | 'validate'
      canGoPrev: false,
      canGoNext: true,
      datasetList: [
        {id: 1, name: "데이터셋 1"},
      ],
      selectedDatasetId: -1,
      datasetSplitRatio: {
        train: 0,
        validation: 0,
        test: 0,
      },
      datasetSplitItems: {
        train: ["2022_002.csv"],
        validation: ["2022_003.csv", "2023_001.csv"],
        test: ["2024_001.csv"],
      },
      seriesData: { 
        time: Array.from({ length: 100 }, (_, i) => new Date(Date.now() + i * 1000).toISOString()),    
        prediction: Array.from({ length: 100 }, (_, i) => Math.random() * 100),
        actual: Array.from({ length: 100 }, (_, i) => Math.random() * 100),
      },
      metrics: { r2: 0.99, mse: 0.01, mae: 0.01, rmse: 0.1 },
    };
  },
  watch: {},
  mounted() {
  },
  computed: {
  },
  methods: {
    prevStep() {
      switch (this.step) {
        case "train":
          this.step = "dataset";
          this.canGoPrev = false;
          break;
        case "validate":
          this.step = "train";
          this.canGoNext = true;
          break;
      }
    },
    nextStep() {
      switch (this.step) {
        case "dataset":
          this.step = "train";
          this.canGoPrev = true;
          break;
        case "train":
          this.step = "validate";
          this.canGoNext = false;
          break;
      }
    },
    // 데이터셋 리스트 조회
    async getDatasetList(){
      const data = await getAxios("/datasets/list");
      this.datasetList = data;  
    },
    // 데이터셋 상세 조회
    async getDatasetDetails(){
      const data = await getAxios(`/datasets/details/${this.selectedDatasetId}`);
        this.datasetSplitRatio = {
          train: data.split.train * 100,
          validation: data.split.validation * 100,
          test: data.split.test * 100,
        };
        this.datasetSplitItems = {
          train: data.dataset_files.train,
          validation: data.dataset_files.validation,
          test: data.dataset_files.test,
        };
    },
  },
};
</script>

<style scoped>
.mid {
  display: grid;
  width: 100%;
  height: 100vh;
  padding: 10px 10px 10px 264px;
  grid-template-columns: 1fr;
  grid-template-rows: 1fr;
}
.mid_content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  max-width: calc(100vw - 17.6em - 40px);
}
.main-container {
  flex: 1;
  overflow: auto;
}

.dataset-step {
  display: flex;
  gap: 16px;
  min-height: 0;
}
.dataset-list-panel {
  width: 240px;
  min-width: 240px;
  display: flex;
  flex-direction: column;
  border: 1px solid #ddd;
  border-radius: 6px;
  overflow: hidden;
}
.dataset-list {
  list-style: none;
  margin: 0;
  padding: 8px 0;
  overflow: auto;
}
.dataset-item {
  padding: 10px 12px;
  cursor: pointer;
}
.dataset-item:hover,
.dataset-item.active {
  background: #e8eef9;
}
.dataset-item.active {
  font-weight: 600;
}
.split-lists-panel {
  flex: 1;
  display: flex;
  flex-direction: row;
  gap: 12px;
  min-height: 0;
  overflow: auto;
}
.split-list-block {
  flex: 1;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  border: 1px solid #ddd;
  border-radius: 6px;
  overflow: hidden;
}
.panel-title {
  padding: 8px 12px;
  font-weight: 600;
  border-bottom: 1px solid #ddd;
}
.panel-title span {
  float: right;
  font-size: 0.8em;
  color: #666;
}
.split-list {
  list-style: none;
  margin: 0;
  padding: 8px;
  overflow: auto;
  flex: 1;
}
.split-item {
  padding: 4px 0;
}
.panel-title {
  font-size: 0.95rem;
}
.footer-container {
  display: flex;
  gap: 10px;
  padding: 12px 0;
  border-top: 1px solid #ddd;
  margin-top: auto;
  justify-content: space-between;
}
.footer-container button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.footer-button {
  width: 150px;
  padding: 10px;
  height: 100%;
  background-color: #3c54ac;
  color: #fff;
  font-size: 1.2em;
  font-weight: 600;
}
</style>

  
  