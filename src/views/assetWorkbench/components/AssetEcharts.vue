<template>
  <div class="asset-echarts-block">
    <div class="echarts-title">
      <slot name="title">{{ title }}</slot>
    </div>
    <div ref="chartRef" class="echarts-content"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import * as echarts from 'echarts';

const props = defineProps<{ title?: string; option: any }>();

const chartRef = ref<HTMLDivElement | null>(null);
let chartInstance: echarts.ECharts | null = null;

const renderChart = () => {
  if (!chartRef.value) return;
  if (!chartInstance) chartInstance = echarts.init(chartRef.value);
  chartInstance.setOption(props.option, true);
};

watch(
  () => props.option,
  () => {
    nextTick(renderChart);
  },
  { deep: true },
);

onMounted(() => {
  renderChart();
  window.addEventListener('resize', resizeChart);
});

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
  window.removeEventListener('resize', resizeChart);
});

function resizeChart() {
  if (chartInstance) {
    chartInstance.resize();
  }
}
</script>

<style scoped lang="less">
.asset-echarts-block {
  background: #fff;
  border-radius: @border-radius-lg;
  box-shadow: @box-shadow-light;
  padding: @spacing-xl @spacing-lg @spacing-md;
  min-height: 380px;
  display: flex;
  flex-direction: column;
  border: 1px solid @border-color-split;
  transition: all @motion-duration-mid @motion-ease-in-out;

  &:hover {
    box-shadow: @box-shadow-base;
  }
}

.echarts-title {
  font-size: @font-size-lg;
  color: @text-color;
  margin-bottom: @spacing-md;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: @font-weight-bold;
}

.echarts-content {
  width: 100%;
  height: 300px;
  flex: 1;
  min-height: 0;
}
</style>
