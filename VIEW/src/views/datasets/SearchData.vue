<template>

    <div class="contents">
        <div id="obs_list">
            <div class="step_wrap">
                관측소 선택
            </div>
            <ObsTree v-model="chked_obs" :obs-list="obs_list" />
        </div>
        <div style="color:black">
            <div class="step_wrap" style="display: flex;">
                <label>시작일시</label> &nbsp;&nbsp;
                <div data-skin="cal" class="w200">
                    <VueDatePicker v-model="start_date" format="yyyy/MM/dd HH:mm" minute-step="10" dark
                        time-picker-inline minutes-increment="10" menu-class-name="dp-custom-menu" locale="kr"
                        :max-date="max_date" class="vuedatepicker" />
                </div> &nbsp;&nbsp; &nbsp;&nbsp;

                <label>종료일시</label> &nbsp;&nbsp;
                <div data-skin="cal" class="w200">
                    <VueDatePicker v-model="end_date" format="yyyy/MM/dd HH:mm" minute-step="10" dark time-picker-inline
                        minutes-increment="10" menu-class-name="dp-custom-menu" locale="kr" :max-date="max_date"
                        class="vuedatepicker" />
                </div> &nbsp;&nbsp; &nbsp;&nbsp;

                <input type="checkbox" name="missing_val" id="missing_val" v-model="missing_val">
                <label for="missing_val">결측치 처리(제거)</label>
                &nbsp;&nbsp; &nbsp;&nbsp;
                <button @click="onSearch">조회하기</button>
            </div>

            <div class="io_box">
                <div class="io_title">입력 컬럼 설정</div>
                <div class="io_grid">
                    <label v-for="c in col_candidates" :key="'in-' + c.key" class="io_item">
                        <input type="checkbox" :value="c.key" v-model="input_cols">
                        <span>{{ c.label }}</span>
                        &nbsp;&nbsp;
                    </label>
                </div>

                <div class="io_title" style="margin-top:10px;">출력 컬럼 설정</div>
                <div class="io_grid">
                    <label v-for="c in col_candidates" :key="'out-' + c.key" class="io_item">
                        <input type="checkbox" :value="c.key" v-model="output_cols">
                        <span>{{ c.label }}</span>
                        &nbsp;&nbsp;
                    </label>
                </div>
            </div>


            <DataTable :columns="columns" :rows="rows" :loading="loading" />

            <div class="month_pager">
                <button class="pager_btn" @click="prevMonth" :disabled="!canPrevMonth">＜</button>

                <div class="ym">
                    <select v-model.number="curYear" @change="syncCurYM(); fetchMonth(1)">
                        <option v-for="y in yearOptions" :key="y" :value="y">{{ y }}</option>
                    </select>
                    <span>년</span>

                    <select v-model.number="curMonth" @change="syncCurYM(); fetchMonth(1)">
                        <option v-for="m in 12" :key="m" :value="m">{{ String(m).padStart(2, '0') }}</option>
                    </select>
                    <span>월</span>
                </div>

                <span style="font-weight:700;">/</span>

                <div class="ym">
                    <select v-model.number="endYear" @change="syncEndYM()">
                        <option v-for="y in yearOptions" :key="'e' + y" :value="y">{{ y }}</option>
                    </select>
                    <span>년</span>

                    <select v-model.number="endMonth" @change="syncEndYM()">
                        <option v-for="m in 12" :key="'e' + m" :value="m">{{ String(m).padStart(2, '0') }}</option>
                    </select>
                    <span>월</span>
                </div>

                <button class="pager_btn" @click="nextMonth" :disabled="!canNextMonth">＞</button>
            </div>
        </div>
    </div>

</template>
<script>
import axios from "axios";
import ObsTree from "../../components/ObsTree.vue";
import dayjs from "dayjs";
import DataTable from "../../components/DataTable.vue";
import qs from "qs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { mapState, mapActions } from "vuex";
dayjs.extend(utc);
dayjs.extend(timezone);

export default {
    name: "SearchData",
    components: { ObsTree, DataTable },

    data() {
        return {
            // ---- obs
            obs_list: [],
            chked_obs: [],

            input_cols: [],     // 사용자가 체크한 입력 컬럼 key들
            output_cols: [],    // 사용자가 체크한 출력 컬럼 key들
            col_candidates: [], // 화면에 뿌릴 후보 [{key, label, type, obscd}]

            // ---- date
            start_date: dayjs("2025-01-01 00:00").toDate(),
            end_date: dayjs("2025-12-31 23:50").toDate(),
            max_date: dayjs().toDate(),
            missing_val: true,

            // ---- table
            loading: false,
            columns: ["time"],
            rows: [],

            // =========================
            // ✅ (추가) 조회/페이징 상태
            // =========================
            page: 1,
            size: 4464,          // 31일 기준 전체 행수는 4464개
            curYM: "",           // "YYYY-MM"
            endYM: "",           // "YYYY-MM"
            curYear: 2025,
            curMonth: 1,
            endYear: 2025,
            endMonth: 12,

            // (추가) 마지막으로 조회에 사용한 검색 조건(저장/다음단계에 필요)
            lastQuery: {
                rf_codes: [],
                wl_codes: [],
                start: "",
                end: "",
                dropna: true,
            },
        };
    },

    computed: {
        ...mapState("MapDataset", ["createReq"]),
        // 시작~종료 날짜 기준 연도 option 생성
        yearOptions() {
            const sY = dayjs(this.start_date).year();
            const eY = dayjs(this.end_date).year();
            const ys = [];
            for (let y = sY; y <= eY; y++) ys.push(y);
            return ys;
        },

        canPrevMonth() {
            return this.curYM > this.startYMFromInput();
        },
        canNextMonth() {
            return this.curYM < this.endYM;
        },
    },
    watch: {
        chked_obs: {
            deep: true,
            handler() {
                this.buildColumnCandidates();
            }
        }
    },
    mounted() {
        this.getObsList();
        this.initMonthRange(); // 초기 월 범위 세팅
    },

    methods: {
        ...mapActions("MapDataset", ["setCreateReq"]),

        async getObsList() {
            const res = await axios.get("/mlops/api/datasets/get_obs_list");
            this.obs_list = res.data ?? [];
        },

        // obs 

        buildColumnCandidates() {
            const selected = new Set(this.chked_obs);

            // obs_list: [{obscd, obsnm, obstype}, ...]
            const rf = [];
            const wl = [];

            for (const o of this.obs_list) {
                if (!selected.has(o.obscd)) continue;
                const code = String(o.obscd);
                const name = String(o.obsnm);

                if (o.obstype === "rf") {
                    //if (code.endsWith("ti")) continue; // 티센 제외(보스 룰)
                    rf.push({ key: code, label: name, type: "rf", obscd: code });
                } else if (o.obstype === "wl") {
                    // WL/Q 후보 둘 다 제공
                    wl.push({ key: `${code}`, label: `${name} 수위(WL)`, type: "wl", obscd: code });
                    //wl.push({ key: `${code}_WL`, label: `${name} 수위(WL)`, type: "wl", obscd: code });
                    //wl.push({ key: `${code}_Q`, label: `${name} 유량(Q)`, type: "q", obscd: code });
                }
            }

            // 후보 목록
            this.col_candidates = [...rf, ...wl];

            // - 입력: 강우(rf) 전부 + (선택) 상류 수위 일부
            // - 출력: wl 중 1개 이상(없으면 경고)
            if (this.input_cols.length === 0) {
                this.input_cols = rf.map(x => x.key); // 강우를 기본 입력으로
            }
            // output은 자동선택 안 하거나, wl 1개 자동선택 가능
        },


        // 체크된 obs를 rf/wl 코드로 분리
        getSelectedCodes() {
            // chked_obs가 obscd 배열이라고 가정
            const selected = new Set(this.chked_obs);

            const rf_codes = [];
            const wl_codes = [];

            for (const o of this.obs_list) {
                if (!selected.has(o.obscd)) continue;

                // ti 제외: 보스 기준(티센강우 제외)
                // if (String(o.obscd).endsWith("ti")) continue;

                if (o.obstype === "rf") rf_codes.push(String(o.obscd));
                if (o.obstype === "wl") wl_codes.push(String(o.obscd));
            }

            return { rf_codes, wl_codes };
        },

        // 월 범위/현재월 초기화
        initMonthRange() {
            const s = dayjs(this.start_date);
            const e = dayjs(this.end_date);

            this.curYM = s.format("YYYY-MM");
            this.endYM = e.format("YYYY-MM");

            this.curYear = s.year();
            this.curMonth = s.month() + 1;

            this.endYear = e.year();
            this.endMonth = e.month() + 1;
        },

        startYMFromInput() {
            return dayjs(this.start_date).format("YYYY-MM");
        },

        // UI select 변경 시 YM 문자열 동기화
        syncCurYM() {
            this.curYM = `${this.curYear}-${String(this.curMonth).padStart(2, "0")}`;
        },
        syncEndYM() {
            this.endYM = `${this.endYear}-${String(this.endMonth).padStart(2, "0")}`;
        },

        addMonths(ym, delta) {
            const d = dayjs(`${ym}-01`).add(delta, "month");
            return d.format("YYYY-MM");
        },

        prevMonth() {
            const prev = this.addMonths(this.curYM, -1);
            if (prev < this.startYMFromInput()) return;

            this.curYM = prev;
            const d = dayjs(`${prev}-01`);
            this.curYear = d.year();
            this.curMonth = d.month() + 1;

            this.fetchMonth(1);
        },

        nextMonth() {
            const next = this.addMonths(this.curYM, +1);
            if (next > this.endYM) return;

            this.curYM = next;
            const d = dayjs(`${next}-01`);
            this.curYear = d.year();
            this.curMonth = d.month() + 1;

            this.fetchMonth(1);
        },

        // 조회 버튼: 조건 확정 + 월 범위 초기화 + 첫 fetch
        async onSearch() {
            // 0) 월 범위 초기화
            this.initMonthRange();
            this.page = 1;

            // 1) 선택 관측소 코드 분리
            const { rf_codes, wl_codes } = this.getSelectedCodes();

            if (rf_codes.length === 0 && wl_codes.length === 0) {
                alert("관측소를 최소 1개 이상 선택하세요.");
                return;
            }
            const req = this.makeBuildCreateReq();
            this.setCreateReq(req)
            // 2) 서버 전달용 시간 문자열(ISO 권장)
            //    백엔드가 ISO를 받게 만드는 게 제일 안전
            const start = dayjs(this.start_date).format("YYYY-MM-DDTHH:mm:ss");
            const end = dayjs(this.end_date).format("YYYY-MM-DDTHH:mm:ss");

            // 3) lastQuery 저장 (나중에 세션 저장/다음 단계에서 사용)
            this.lastQuery = {
                rf_codes,
                wl_codes,
                start,
                end,
                dropna: this.missing_val,
            };

            // 4) 현재월 조회
            await this.fetchMonth(1);
        },

        // 월 데이터 조회
        async fetchMonth(page = 1) {
            if (!this.lastQuery.start) {
                // 최초 검색 전이라면 현재 입력값으로 임시 세팅
                const { rf_codes, wl_codes } = this.getSelectedCodes();
                this.lastQuery = {
                    rf_codes,
                    wl_codes,
                    start: dayjs(this.start_date).format("YYYY-MM-DDTHH:mm:ss"),
                    end: dayjs(this.end_date).format("YYYY-MM-DDTHH:mm:ss"),
                    dropna: this.missing_val,
                };
            }

            this.loading = true;
            try {
                const params = {
                    // 기간
                    start: this.lastQuery.start,
                    end: this.lastQuery.end,

                    // 월 페이징
                    month: this.curYM, // "YYYY-MM"
                    page,
                    size: this.size,

                    // 옵션
                    dropna: this.lastQuery.dropna,
                    //include_ti: true, //티센계수 포함여부
                    //include_q: false, //유량자료 포함여부

                    // 선택 관측소
                    rf_codes: this.lastQuery.rf_codes,
                    wl_codes: this.lastQuery.wl_codes,
                };

                // axios는 배열 파라미터를 rf_codes[]=... 형태로 보낼 수 있어요.
                // 백엔드가 list[str] Query로 받으면 OK
                const res = await axios.get("/mlops/api/datasets/view/table",
                    {
                        params: params,
                        paramsSerializer: (params) => qs.stringify(params, { arrayFormat: "repeat" }),
                    },
                );

                const data = res.data ?? {};
                this.columns = data.columns ?? ["time"];
                this.rows = data.rows ?? [];
                this.page = page;
            } finally {
                this.loading = false;
            }
        },

        makeBuildCreateReq() { // 데이터셋 구성 메타정보 생성
            // chked_obs: 사용자가 체크한 관측소코드 배열(ObsTree v-model)
            // obs_list: [{obscd, obsnm, obstype}, ...]
            const selected = new Set(this.chked_obs);

            const rf = [];
            const wl = [];
            const obs_map = {};

            for (const o of this.obs_list) {
                const code = String(o.obscd);
                if (!selected.has(code)) continue;

                obs_map[code] = String(o.obsnm) + (o.obstype==='wl' ? "_WL" : "");

                if (o.obstype === "rf") {
                    rf.push(code);
                } else if (o.obstype === "wl") {
                    wl.push(code);
                }
            }

            // io: v1에서 targets는 WL 고정, targets에는 "관측소코드"만 넣음
            // UI에서 output_cols를 따로 두고 있다면 그걸 쓰면 됨.
            // (아래는 예시: 첫번째 wl을 타깃으로 자동 설정. 보스 UI에 맞게 변경)
            const targets = this.output_cols?.length ? this.output_cols : (wl.length ? [wl[0]] : []);

            // inputs: 현재 input_cols가 코드 리스트라고 했으니 그대로 사용
            const inputs = this.input_cols?.length ? this.input_cols : rf;

            // split: 프로토타입 기본값
            const split = { train: 0.7, val: 0.15, test: 0.15 };

            const start_ymdhm = dayjs(this.start_date).format("YYYY-MM-DD HH:mm");
            const end_ymdhm   = dayjs(this.end_date).format("YYYY-MM-DD HH:mm");

            return {
                dataset_name: "example_project", // UI에서 입력 받는 값으로 교체
                obs: { rf, wl },
                obs_map,
                io: { inputs, targets },
                split,
                start: start_ymdhm,
                end: end_ymdhm,
            };
        }

    },
};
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
    height: calc(100% - 80px);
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