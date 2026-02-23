<template>
  <div class="mid">
    <div class="mid_content">
      <div class="step_wrap">
        <span id="search" :class="step == 'search' ? 'on' : ''">
          데이터 조회(DB)</span> &nbsp;&nbsp;&nbsp;&nbsp;
        <span>▶</span> &nbsp;&nbsp;&nbsp;&nbsp;
        <span id="seperate" :class="step == 'seperate' ? 'on' : ''">
          강우사상 분리</span>
      </div>

      <SearchData v-if="step == 'search'" />
      <SeperateData v-else />

      <div class="step_wrap">
        <button @click="moveToStep('search')">이전으로</button>
        <button @click="moveToStep('seperate')">다음으로</button>
      </div>
    </div>
  </div>
  <LoadingSpinner :text=this.loadingTxt :isLoadingNow=this.isLoading />
</template>
<script>
import SearchData from "./SearchData.vue";
import SeperateData from "./SeperateData.vue";
import { mapState, mapActions } from "vuex";
import axios from "axios"
import LoadingSpinner from "../../components/LoadingSpinner.vue";

export default {
  name: "DatasetUploadMain",
  components: { SearchData, SeperateData, LoadingSpinner },

  data() {
    return {
      // ---- step
      step: "search",
      loadingTxt: "",
      isLoading: false,      
      is_develop : true
    };
  },

  computed: {
    ...mapState("MapDataset", ["createReq", "buildId"]),
    max_step(){
      return this.step_list.length - 1;
    }
  },

  mounted() {
  },

  methods: {
    ...mapActions("MapDataset", ["setBuildId"]),
    moveToStep(step) {
      if (step == 'seperate') {
        //데이터셋 분리
        this.createBuildInfo(step);
      }else{
        //이전으로 이동
        this.step = step
      }
    },
    async createBuildInfo(step) {
      if (this.createReq == null) {
        alert("데이터 조회를 실행해주세요!");
        return;
      }
      const params = this.createReq
      const res = await axios.post("/mlops/api/datasets/create/buildinfo", params);
      this.setBuildId(res.data);
      if (this.is_develop){
        this.step = step
        return;
      }
      if (this.buildId != null) {
        try {
          this.loadingTxt = "연도별 Raw 데이터 생성중입니다";
          this.isLoading = true;
          console.time(); // 측정 시작
          await axios.post(`/mlops/api/datasets/create/${this.buildId.id}/export_raw`);
          console.timeEnd(); // 측정 종료
          this.step = step
        } catch (e) {
          console.log(e);
          alert("Raw데이터 생성중 오류가 발생했습니다.");
        } finally {
          this.isLoading = false;
          this.loadingTxt = "";

        }

      }
    }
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
}

.step_wrap {
  height: 40px;
  width: 100%;
  color: black;
  font-size: 15px;
  line-height: 40px;
}

span.on {
  color: blue;
  font-size: 16px;
  font-weight: 700;
}

button {
  border-radius: 5px;
  background-color: gray;
  color: white;
  width: 120px;
  height: 30px;
  line-height: 30px;
}


/* data-skin="cal" */
[data-skin="cal"] {
  display: block;
}

[data-skin="cal"] input {
  width: 100%;
  padding: 0 12px 0 40px;
  color: #fff;
  font-size: 13px;
  line-height: 42px;
  background: #101013 url(../images/cal_img01.svg) no-repeat left 12px center / 16px auto;
  border: 1px solid #3C3C47;
  box-shadow: 0px 2px 3px 0px rgba(0, 0, 0, 0.03);
  border-radius: 8px;
  -webkit-transition: all 0.2s linear;
  transition: all 0.2s linear;
}

[data-skin="cal"][data-size="s"] input {
  line-height: 32px;
}

[data-skin="cal"] input::placeholder {
  color: #7E7E87;
}

.w200 {
  width: 200px;
}

.month_pager {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  height: 40px;
}

.pager_btn {
  width: 34px;
  height: 28px;
  border-radius: 4px;
  background: #fff;
  color: #000;
  border: 1px solid #888;
  cursor: pointer;
}

.pager_btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.ym {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ym select {
  height: 28px;
  border: 1px solid #bbb;
  border-radius: 4px;
  padding: 0 6px;
  color: black;
}
</style>