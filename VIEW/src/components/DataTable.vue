<template>
  <div class="tableWrap" :style="wrapStyle">
    <table class="tbl">
      <thead>
        <tr>
          <th v-for="c in columns" :key="c">{{ c }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(r, i) in rows" :key="i">
          <td v-for="c in columns" :key="c">{{ r[c] }}</td>
        </tr>
      </tbody>
    </table>

    <div v-if="loading" class="loading">로딩중...</div>
    <div v-if="!loading && rows.length === 0" class="empty">데이터 없음</div>
  </div>
</template>

<script>
export default {
  name: "DataTable",
  props: {
    columns: { type: Array, required: true },
    rows: { type: Array, required: true },
    loading: { type: Boolean, default: false },
    
    height: { type: [String, Number], default: 600 }, // 600 or "600px"
  },
  computed: {
    wrapStyle() {
      const h = this.height;
      return { height: typeof h === "number" ? `${h}px` : h };
    },
  },
};
</script>

<style scoped>
.tableWrap {
  position: relative;
  overflow: auto;
}

.tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.tbl th,
.tbl td {
  border: 1px solid #333;
  padding: 4px 6px;
  text-align: right;
  white-space: nowrap;
}

.tbl th:first-child,
.tbl td:first-child {
  text-align: left;
}

.tbl thead th {
  position: sticky;
  top: 0;
  background: #f2e9c6;
  z-index: 2;
}

.loading,
.empty {
  position: absolute;
  z-index: 15;
  top: 50%;
  right: 45%;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid #bbb;
  border-radius: 4px;
  font-size: 13px;
}
</style>
