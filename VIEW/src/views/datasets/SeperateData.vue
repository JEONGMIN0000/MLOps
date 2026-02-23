  <template>
    <div class="step_wrap">
      <div class="selbx">
        강우사상 분리 기법 선택 : &nbsp;
        <label for="sel_01" class="hidden">강우 사상 분리 기법</label>
        <select name="su_sel" id="sel_01" selected="selected" data-type="select_box" onfocus="" onblur=""
          v-model=seperateType>
          <option :value="0">
            MIET 분리 기법
          </option>
        </select>
      </div>
    </div>
    <div class="contents">
      <div style="display:flex; flex-direction: column;">
        <div>
          <input type='radio' name='decisionOpt' value='sum' v-model="decisionOpt" /> 전체 강우 기준 분리
        </div>
        <div>
          <input type='radio' name='decisionOpt' value='thissen'  v-model="decisionOpt" />thissen 강우 기준 분리
        </div>
        <div>
          <span>Lag Max : </span>
          <input type="number" v-model="lagMax" style="border:1px solid black;width:100px;">
        </div>
        <button>MIET 결정</button>
        <div class="step_wrap">자기상관 분석 MIET 결정 / 강우사상 분리</div>
        <div style="flex:1; display:grid; grid-template-columns: 100%; grid-template-rows: 50% 50%;">
          <DataTable :columns="autocorr_columns" :rows="autocorr_rows" :loading="loadingDecision" :height="'100%'" />
          <DataTable :columns="event_columns" :rows="event_rows" :loading="loadingDecision" :height="'100%'" />
        </div>
      </div>

    </div>
  </template>
<script>
import DataTable from '../../components/DataTable.vue';
export default {
  name: 'SeperateData',
  components: {
    DataTable
  },
  data() {
    return {
      seperateType: 0,
      decisionOpt : "sum",
      lagMax: 100,
      loadingDecision:false,
      autocorr_columns: ["MIET", "Autocorrs"],
      autocorr_rows: [],

      event_columns: ["Index", "Start Index", "End Index"],
      event_rows: [],
      buildId : "6f11d3491b204e068b3d8ee37e9c1303",
    }
  },
  setup() { },
  created() { },
  mounted() { },
  unmounted() { },
  methods: {}
}
</script>
<style scoped>
.step_wrap {
  height: 40px;
  width: 100%;
  color: black;
  font-size: 15px;
  line-height: 40px;
}

.contents {
  width: 100%;
  height: calc(100% - 120px);
  display: grid;
  grid-template-columns: 30% 70%;
  grid-template-rows: 100%;
}

button {
  border-radius: 5px;
  background-color: gray;
  color: white;
  width: 120px;
  height: 30px;
  line-height: 30px;
}

.selbx,
.selbx {
  position: relative;
  width: 200px;
  height: 40px;
  border-radius: 5px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  margin-right: 10px;
}

.selbx select {
  width: 100%;
  height: 100%;
  padding: 0 0.5em;
  background-color: rgba(53, 57, 65, 1);
  /* background-image: url(../images/chevron-left.svg) no-repeat 8.5em center rotate(90deg); */
  color: #fff;
  border: 0;
  border-radius: 5px;
  font-size: 1em;
  outline: none;
  z-index: 1;
  position: absolute;
}

.selbx .custom_input,
.selbx .custom_input {
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: 5px;
  background: rgba(53, 57, 65, 1);
  color: rgba(255, 255, 255, 1);
  position: absolute;
  padding-left: 0.5em;
  /*text-align: center;*/
}
</style>