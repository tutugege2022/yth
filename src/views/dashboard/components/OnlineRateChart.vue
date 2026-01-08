<template>
  <a-card class="chart-card" :title="$t('dashboard.onlineRate.title')">
    <div class="chart-container">
      <div ref="onlineRateChart" class="chart">
        <div v-if="!chartDisplayed" class="chart-fallback">
          <div class="fallback-text">{{ $t('dashboard.onlineRate.chartLoading') }}</div>
          <a-button @click="initChart" size="small" style="margin-top: 8px">
            {{ $t('dashboard.onlineRate.manualInit') }}
          </a-button>
        </div>
      </div>
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import * as echarts from 'echarts';
import type { OnlineRateData } from '../types';

interface Props {
  onlineRateData: OnlineRateData;
}

const props = defineProps<Props>();
const { t } = useI18n();

const onlineRateChart = ref();
const chartDisplayed = ref(false);
let chartInstance: echarts.ECharts | null = null;

// Initialize online rate pie chart
const initChart = () => {
  console.log('Init asset status stacked bar chart...');
  console.log('ECharts version:', echarts.version);
  console.log('Chart container:', onlineRateChart.value);
  console.log('API data:', props.onlineRateData);

  if (!onlineRateChart.value) {
    console.error('Chart container does not exist');
    return;
  }

  // Check container size
  const container = onlineRateChart.value;
  const rect = container.getBoundingClientRect();
  console.log('Container size:', rect.width, 'x', rect.height);

  if (rect.width === 0 || rect.height === 0) {
    console.error('Container size is 0, cannot initialize chart');
    return;
  }

  // 数据转换：将接口返回的 stats 与 labels 转为堆叠条形图需要的数据
  const labels = props.onlineRateData?.labels || {};
  const allCategories = Object.keys(labels);
  if (!allCategories.length) {
    console.warn('No categories data');
    return;
  }
  // 过滤掉三种状态值合计为 0 的分类
  const categories = allCategories.filter((cat) => {
    const arr = props.onlineRateData.stats[cat] || [];
    const obj = Object.assign({ online: 0, offline: 0, maintenance: 0 }, ...arr);
    const total =
      (Number(obj.online) || 0) + (Number(obj.offline) || 0) + (Number(obj.maintenance) || 0);
    return total > 0;
  });
  if (!categories.length) {
    console.warn('All categories totals are 0, nothing to display');
    return;
  }
  const statusKeys = ['online', 'offline', 'maintenance'];
  const statusNameMap: Record<string, string> = {
    online: t('common.online'),
    offline: t('common.offline'),
    maintenance: t('common.maintenance'),
  };
  const statusColorMap: Record<string, string> = {
    online: '#52c41a', // 绿色
    offline: '#afafaf', // 更浅的灰色，避免与悬浮背景冲突
    maintenance: '#faad14', // 黄色
  };

  try {
    // If an instance already exists, dispose it first
    if (chartInstance) {
      chartInstance.dispose();
    }

    chartInstance = echarts.init(onlineRateChart.value);
    console.log('ECharts instance created successfully');

    // 组装堆叠条形图配置
    const series = statusKeys.map((key) => ({
      name: statusNameMap[key] || key,
      type: 'bar',
      stack: 'total',
      label: {
        show: true,
        formatter: (params: any) => {
          const val = Number(params.value) || 0;
          return val === 0 ? '' : val;
        },
      },
      emphasis: { focus: 'series' },
      itemStyle: { color: statusColorMap[key] },
      data: categories.map((cat) => {
        const arr = props.onlineRateData.stats[cat] || [];
        const obj = Object.assign({ online: 0, offline: 0, maintenance: 0 }, ...arr);
        const val = Number(obj[key]) || 0;
        return val;
      }),
    }));

    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
          shadowStyle: {
            // 使用轻微的蓝色半透明，增强与离线灰的区分
            color: 'rgba(24, 144, 255, 0.12)',
          },
        },
        formatter: (params: any) => {
          // 过滤掉值为 0 的项
          const items = Array.isArray(params) ? params : [params];
          const filtered = items.filter((p) => Number(p.value) > 0);
          if (filtered.length === 0) return '';
          const title = filtered[0]?.axisValueLabel ?? '';
          const rows = filtered.map((p) => `${p.marker}${p.seriesName}: ${p.value}`).join('<br/>');
          return `${title}<br/>${rows}`;
        },
      },
      legend: { top: 8 },
      grid: { left: '3%', right: '4%', top: 60, bottom: '3%', containLabel: true },
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: categories.map((c) => labels[c] || c) },
      series,
    } as echarts.EChartsOption;

    console.log('Chart configuration:', option);
    if (chartInstance) {
      chartInstance.setOption(option);
      chartDisplayed.value = true;
    }

    // Force re-render
    if (chartInstance) {
      chartInstance.resize();
      console.log('Chart resize completed');
    }

    // Listen for window resize to re-adjust chart size
    window.addEventListener('resize', () => {
      chartInstance?.resize();
    });
  } catch (error) {
    console.error('Failed to initialize online rate chart:', error);
  }
};

// 数据变化时重建图表
watch(
  () => props.onlineRateData,
  async () => {
    await nextTick();
    setTimeout(() => initChart(), 100);
  },
  { deep: true },
);

onMounted(() => {
  // Ensure chart is initialized after the component is fully mounted
  setTimeout(() => {
    if (onlineRateChart.value) {
      initChart();
    }
  }, 500);
});

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
});
</script>

<style scoped lang="less">
.chart-card {
  // margin-bottom: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  :deep(.ant-card-head) {
    padding: 16px 20px 12px;
    border-bottom: 1px solid #f0f0f0;

    .ant-card-head-title {
      font-size: 16px;
      font-weight: 600;
      color: #262626;
    }
  }

  :deep(.ant-card-body) {
    padding: 16px 20px 20px;
  }

  .chart-container {
    height: 100%;
    display: flex;
    flex-direction: column;

    .chart {
      width: 100%;
      height: 100%;
      margin-bottom: 0;
      position: relative;
      min-height: 400px; // 增加最小高度
      display: flex;
      align-items: center;
      justify-content: center;

      .chart-fallback {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        width: 100%;
        color: #8c8c8c;

        .fallback-text {
          color: #8c8c8c;
          font-size: 14px;
          margin-bottom: 8px;
        }
      }
    }

    .chart-legend {
      padding: 12px 16px;
      min-width: 0;
      margin-top: 12px;

      .legend-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        min-width: 0;
      }

      .legend-item {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        width: 100%;
        padding: 4px 0;

        .legend-color {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        }

        .legend-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;

          .legend-label {
            font-size: 12px;
            color: #595959;
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            line-height: 1.2;
          }

          .legend-value {
            font-size: 12px;
            font-weight: 600;
            color: #262626;
            line-height: 1.2;
          }
        }
      }
    }
  }
}
</style>
