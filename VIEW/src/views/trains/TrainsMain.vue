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
              @click="onSelectDataset(ds)"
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
        <TrainingPage :dataset="currentDataset" />
      </div>
      <div v-show="step === 'validate'" class="main-container">
        검증
        <div>
          모의기준 일시
          <input class="datetime-input" type="datetime-local" v-model="validationDate" />
          <div>
            <div>
              <label>
                <input type="radio" name="validationType" v-model="validationType" value="0">
                <span>1회 예측 수행</span>
              </label>
              <label>
                <input type="radio" name="validationType" v-model="validationType" value="1">
                <span>1시간 뒤 시점 예측 결과 모으기</span>
              </label>
              <label>
                <input type="radio" name="validationType" v-model="validationType" value="3">
                <span>3시간 뒤 시점 예측 결과 모으기</span>
              </label>
            </div>
          </div>
        </div>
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
import { getAxios } from "@/config/api";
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
      selectedDatasetDetail: null,
      seriesData: { 
        time: Array.from({ length: 100 }, (_, i) => new Date(Date.now() + i * 1000).toISOString()),    
        prediction: Array.from({ length: 100 }, (_, i) => Math.random() * 100),
        actual: Array.from({ length: 100 }, (_, i) => Math.random() * 100),
      },
      metrics: { r2: 0.99, mse: 0.01, mae: 0.01, rmse: 0.1 },
      validationType: 0,
      validationDate: new Date(),
    };
  },
  watch: {},
  mounted() {
  },
  computed: {
    currentDataset() {
      const item = this.datasetList.find((ds) => ds.id === this.selectedDatasetId);
      if (!item) return null;
      return { ...item, ...this.selectedDatasetDetail };
    },
  },
  methods: {
    onSelectDataset(ds) {
      this.selectedDatasetId = ds.id;
      this.getDatasetDetails();
    },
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
      this.datasetList = data.data;  
    },
    // 데이터셋 상세 조회 (obs_map, io 기준으로 inputColumns/outputColumn 변환)
    async getDatasetDetails() {
      console.log(this.selectedDatasetId);
      if (this.selectedDatasetId == null || this.selectedDatasetId < 0) return;
      const data = await getAxios(`/datasets/details/${this.selectedDatasetId}`);
      console.log(data);
      const split = data.data.split || {};
      const files = data.data.dataset_files || {};
      this.datasetSplitRatio = {
        train: Math.round(split.train * 100),
        validation: Math.round(split.val * 100),
        test: Math.round(split.test * 100),
      };
      console.log(this.datasetSplitRatio);
      this.datasetSplitItems = {
        train: files.train || [],
        validation: files.validation || files.valid || [],
        test: files.test || [],
      };
      console.log(this.datasetSplitItems);
      const rfSet = new Set(data.data.obs?.rf || []);
      const wlSet = new Set(data.data.obs?.wl || []);
      const obsMap = data.data.obs_map || {};
      const inputColumns = (data.data.io?.inputs || []).map((code) => ({
        name: `${obsMap[code] || code} ${rfSet.has(code) ? "강우" : wlSet.has(code) ? "수위" : ""}`.trim(),
        code,
        type: "float",
      }));
      const targetCode = data.data.io?.targets?.[0];
      const outputColumn = targetCode
        ? { name: `${obsMap[targetCode] || targetCode} 수위`, code: targetCode, type: "float" }
        : { name: "", code: "", type: "float" };
      this.selectedDatasetDetail = {
        ...data.data,
        inputColumns,
        outputColumn,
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
.datetime-input {
  width: 200px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1.2em;
}
</style>

  
  