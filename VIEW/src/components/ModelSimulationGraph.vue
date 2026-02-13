<!-- Highcharts 라인 2개: prediction, actual + metrics 표시 -->
<template>
  <div class="model-simulation-graph">
    <div v-if="hasMetrics" class="metrics-box">
      <div class="metrics-row"><span class="label">R²</span><span class="value">{{ formatMetric(metrics.r2) }}</span></div>
      <div class="metrics-row"><span class="label">MSE</span><span class="value">{{ formatMetric(metrics.mse) }}</span></div>
      <div class="metrics-row"><span class="label">MAE</span><span class="value">{{ formatMetric(metrics.mae) }}</span></div>
      <div class="metrics-row"><span class="label">RMSE</span><span class="value">{{ formatMetric(metrics.rmse) }}</span></div>
    </div>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script>
import Highcharts from "highcharts";

export default {
  name: "ModelSimulationGraph",
  props: {
    /** 시계열: [{ time, prediction, actual }, ...] 또는 { time: [], prediction: [], actual: [] } */
    seriesData: {
      type: [Array, Object],
      default: () => [],
    },
    /** 지표: { r2, mse, mae, rmse } */
    metrics: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return { chart: null };
  },
  computed: {
    hasMetrics() {
      const m = this.metrics;
      return m && (m.r2 != null || m.mse != null || m.mae != null || m.rmse != null);
    },
  },
  watch: {
    seriesData: { handler() { this.renderChart(); }, deep: true },
  },
  mounted() {
    this.renderChart();
  },
  beforeUnmount() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  },
  methods: {
    formatMetric(v) {
      if (v == null || v === "") return "-";
      const n = Number(v);
      if (Number.isNaN(n)) return String(v);
      if (Math.abs(n) < 1e-4 || Math.abs(n) >= 1e6) return n.toExponential(4);
      return n.toFixed(4);
    },
    renderChart() {
      if (!this.$refs.chartRef) return;
      const { time, prediction, actual } = this.normalizedSeries();
      const predictionData = time.map((t, i) => [this.toTimestamp(t), prediction[i] != null ? Number(prediction[i]) : null]);
      const actualData = time.map((t, i) => [this.toTimestamp(t), actual[i] != null ? Number(actual[i]) : null]);

      const allY = [...predictionData.map((p) => p[1]), ...actualData.map((p) => p[1])].filter((v) => v != null && !Number.isNaN(v));
      const dataMax = allY.length ? Math.max(...allY) : 100;
      const yMax = dataMax * 1.2;

      const options = {
        chart: { type: "line" },
        title: { text: null },
        xAxis: { type: "datetime", title: { text: "시간" } },
        yAxis: { title: { text: null }, max: yMax, labels: { format: "{value} EL.m" } },
        tooltip: { shared: true, xDateFormat: "%Y-%m-%d %H:%M", valueSuffix: " EL.m" },
        legend: { enabled: true },
        credits: { enabled: false },
        series: [
          { name: "예측", data: predictionData, type: "line" },
          { name: "실제", data: actualData, type: "area", fillOpacity: 0.3 },
        ],
      };

      if (this.chart) {
        this.chart.update(options, true);
      } else {
        this.chart = Highcharts.chart(this.$refs.chartRef, options);
      }
    },
    normalizedSeries() {
      const d = this.seriesData;
      if (!d) return { time: [], prediction: [], actual: [] };
      if (Array.isArray(d) && d.length) {
        const time = [];
        const prediction = [];
        const actual = [];
        d.forEach((row) => {
          time.push(row.time != null ? row.time : row.x);
          prediction.push(row.prediction != null ? row.prediction : row.y);
          actual.push(row.actual != null ? row.actual : row.y2);
        });
        return { time, prediction, actual };
      }
      if (d.time && Array.isArray(d.time)) {
        return {
          time: d.time,
          prediction: d.prediction || [],
          actual: d.actual || [],
        };
      }
      return { time: [], prediction: [], actual: [] };
    },
    toTimestamp(t) {
      if (t == null) return null;
      if (typeof t === "number" && !Number.isNaN(t)) return t;
      const d = new Date(t);
      return Number.isNaN(d.getTime()) ? null : d.getTime();
    },
  },
};
</script>

<style scoped>
.model-simulation-graph {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 300px;
}
.metrics-box {
  position: absolute;
  left: 12px;
  top: 12px;
  z-index: 2;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 10px 14px;
  font-size: 0.9rem;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}
.metrics-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.metrics-row .label {
  font-weight: 600;
  color: #555;
}
.metrics-row .value {
  font-variant-numeric: tabular-nums;
}
.chart-container {
  width: 100%;
  height: 100%;
  min-height: 300px;
}
</style>
