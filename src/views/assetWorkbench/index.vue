<template>
  <div class="com-wrap-container">
    <!-- Page Header -->
    <PageHeader :title="$t('assetWorkbench.title')" />
    <div class="workbench-content">
      <div class="workbench-cards">
        <AssetStatCard :title="t('assetWorkbench.total')" :value="total?.total ?? '-'">
          <template #desc>
            <span
              :class="{
                up: (total?.monthlyGrowth ?? 0) > 0,
                down: (total?.monthlyGrowth ?? 0) < 0,
              }"
            >
              {{ (total?.monthlyGrowth ?? 0) > 0 ? '↑' : '↓' }}
              {{ Math.abs(total?.monthlyGrowth ?? 0) }}%
              {{ t('assetWorkbench.totalTip') }}
            </span>
          </template>
        </AssetStatCard>
        <AssetStatCard :title="t('assetWorkbench.os')">
          <template #value>
            <span class="os-label">{{ t('assetWorkbench.osWindows') }}</span>
            <span class="os-num">{{ os?.Windows?.quantity ?? '-' }}</span>
            <span class="os-proportion">({{ os?.Windows?.proportion ?? '-' }}%)</span>
            <span class="os-label">{{ t('assetWorkbench.osMac') }}</span>
            <span class="os-num">{{ os?.Mac?.quantity ?? '-' }}</span>
            <span class="os-proportion">({{ os?.Mac?.proportion ?? '-' }}%)</span>
            <span class="os-label">{{ t('assetWorkbench.osLinux') }}</span>
            <span class="os-num">{{ os?.Linux?.quantity ?? '-' }}</span>
            <span class="os-proportion">({{ os?.Linux?.proportion ?? '-' }}%)</span>
            <span class="os-label">{{ t('assetWorkbench.osOther') }}</span>
            <span class="os-num">{{ os?.Others?.quantity ?? '-' }}</span>
            <span class="os-proportion">({{ os?.Others?.proportion ?? '-' }}%)</span>
          </template>
          <template #desc>{{ t('assetWorkbench.osTip') }}</template>
        </AssetStatCard>
        <AssetStatCard :title="t('assetWorkbench.online')" :value="online?.online ?? '-'">
          <template #desc>
            <span class="online-rate"
              >{{ online?.rate ?? '-' }}% {{ t('assetWorkbench.onlineTip') }}</span
            >
          </template>
        </AssetStatCard>
        <AssetStatCard
          :title="t('assetWorkbench.alert')"
          :value="alert?.total ?? '-'"
          status="danger"
        >
          <template #desc>
            <span class="general"
              >● {{ t('assetWorkbench.alertGeneral') }}: {{ alert?.general ?? '-' }}</span
            >
            <span class="important"
              >● {{ t('assetWorkbench.alertImportant') }}: {{ alert?.important ?? '-' }}</span
            >
            <span class="serious"
              >● {{ t('assetWorkbench.alertSerious') }}: {{ alert?.serious ?? '-' }}</span
            >
          </template>
        </AssetStatCard>
      </div>
      <div class="workbench-charts">
        <AssetEcharts :option="typeChartOption" :title="t('assetWorkbench.type')">
          <template #title>
            {{ t('assetWorkbench.type') }}
            <a class="chart-link">{{ t('assetWorkbench.typeDetail') }}</a>
          </template>
        </AssetEcharts>
        <AssetEcharts :option="statusChartOption" :title="t('assetWorkbench.status')">
          <template #title>
            {{ t('assetWorkbench.status') }}
            <a class="chart-link">{{ t('assetWorkbench.statusDetail') }}</a>
          </template>
        </AssetEcharts>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { PageHeader } from '@/components';
import { computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { AssetStatCard, AssetEcharts } from './components';
import { useAssetWorkbenchData } from './composables';

const { t } = useI18n();
const { total, os, online, alert, type, status, fetchData } = useAssetWorkbenchData();

const typeChartOption = computed(() => ({
  tooltip: { trigger: 'item' },
  legend: { orient: 'vertical', right: 10, top: 'center' },
  series: [
    {
      name: t('assetWorkbench.type'),
      type: 'pie',
      radius: ['60%', '80%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
      data: type.value
        ? [
            { name: '交换机', value: type.value.Switch },
            { name: '服务器', value: type.value.Server },
            { name: '防火墙', value: type.value.Security },
          ]
        : [],
    },
  ],
}));

const statusChartOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  xAxis: {
    type: 'category',
    data: ['在线', '离线', '告警', '维修中', '闲置', '重装'],
    axisTick: { alignWithLabel: true },
  },
  yAxis: { type: 'value' },
  series: [
    {
      name: t('assetWorkbench.status'),
      type: 'bar',
      barWidth: '60%',
      data: status.value
        ? [
            status.value.online,
            status.value.offline,
            status.value.alarm,
            status.value.maintenance,
            status.value.idle,
            status.value.reinstall,
          ]
        : [],
      itemStyle: { borderRadius: [8, 8, 0, 0] },
    },
  ],
}));

onMounted(() => {
  fetchData();
});
</script>

<style scoped lang="less">
.com-wrap-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.workbench-content {
  flex: 1;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: @spacing-lg;
}

.workbench-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: @spacing-lg;
  flex-shrink: 0;
}

.workbench-charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: @spacing-lg;
  flex: 1;
  min-height: 0;
}

.os-label {
  color: @text-color-secondary;
  font-size: @font-size-sm;
  margin-right: @spacing-xs;
}

.os-num {
  color: @text-color;
  font-weight: @font-weight-bold;
  margin-right: @spacing-xs;
}

.os-proportion {
  color: @text-color-secondary;
  font-size: @font-size-sm;
}

.general {
  color: #faad14; // 黄色
  font-size: @font-size-sm;
  margin-right: @spacing-sm;
}

.important {
  color: #ff7a45; // 橙色
  font-size: @font-size-sm;
  margin-right: @spacing-sm;
}

.serious {
  color: #ff4d4f; // 红色
  font-size: @font-size-sm;
}

.online-rate {
  color: @success-color;
  font-weight: @font-weight-medium;
}

.up {
  color: @success-color;
}

.down {
  color: @error-color;
}

.chart-link {
  color: @primary-color;
  font-size: @font-size-sm;
  text-decoration: none;
  margin-left: @spacing-sm;

  &:hover {
    color: @primary-color-hover;
  }
}

@media (max-width: @screen-md) {
  .workbench-cards {
    grid-template-columns: 1fr;
  }

  .workbench-charts {
    grid-template-columns: 1fr;
  }
}
</style>
