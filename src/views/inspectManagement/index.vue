<template>
  <div class="com-wrap-container">
    <!-- 页面标题 -->
    <PageHeader :title="t('inspect.title')" />

    <!-- Tab容器 -->
    <div class="tab-container">
      <a-tabs v-model:active-key="activeTab" class="inspect-tabs">
        <!-- 网络设备巡检 -->
        <a-tab-pane key="network">
          <template #tab>
            <span class="iconfont icon-erji-wangluotuopu"></span>
            <span>{{ t('inspect.tabs.network') }}</span>
          </template>
          <InspectTabContent
            type="network"
            :title="t('inspect.tabs.network')"
            :total-label="t('inspect.networkTotal')"
            :legend-items="networkLegendItems"
          />
        </a-tab-pane>

        <!-- Scada运维 -->
        <a-tab-pane key="scada">
          <template #tab>
            <span class="iconfont icon-fuwuqi"></span>
            <span>{{ t('inspect.tabs.scada') }}</span>
          </template>
          <ScadaTabContent
            type="scada-realtime"
            :title="t('inspect.tabs.scada')"
            :total-label="t('inspect.scadaTotal')"
            :legend-items="scadaLegendItems"
          />
        </a-tab-pane>

        <!-- 会议室巡检 -->
        <a-tab-pane key="meeting">
          <template #tab>
            <span class="iconfont icon-shexiangtou_shiti"></span>
            <span>{{ t('inspect.tabs.meeting') }}</span>
          </template>
          <InspectTabContent
            type="meeting"
            :title="t('inspect.tabs.meeting')"
            :total-label="t('inspect.meetingTotal')"
            :legend-items="meetingLegendItems"
          />
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>
<script setup lang="ts">
import { PageHeader } from '@/components';
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import InspectTabContent from './components/InspectTabContent.vue';
import ScadaTabContent from './components/ScadaTabContent.vue';
import type { InspectType, LegendItem } from './types';

const { t } = useI18n();

// 当前激活的tab
const activeTab = ref<InspectType>('network');

// 图例配置
const networkLegendItems = computed<LegendItem[]>(() => [
  { label: t('inspect.legend.normal'), color: '#52c41a', icon: '✓' },
  { label: t('inspect.legend.abnormal'), color: '#ff4d4f', icon: '✗' },
]);

const scadaLegendItems = computed<LegendItem[]>(() => [
  { label: t('inspect.legend.normal'), color: '#52c41a', icon: '✓' },
  { label: t('inspect.legend.abnormal'), color: '#ff4d4f', icon: '✗' },
  { label: t('inspect.legend.good'), color: '#1890ff', icon: '●' },
]);

const meetingLegendItems = computed<LegendItem[]>(() => [
  { label: t('inspect.legend.normal'), color: '#52c41a', icon: '✓' },
  { label: t('inspect.legend.abnormal'), color: '#ff4d4f', icon: '✗' },
]);
</script>

<style scoped lang="less">
.tab-container {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}
.inspect-tabs {
  :deep(.ant-tabs-nav) {
    padding-left: 24px;
    margin-bottom: 0;
  }

  :deep(.ant-tabs-content-holder) {
    padding: 0;
  }

  :deep(.ant-tabs-tabpane) {
    padding: 0;
  }

  // 为 tab 图标添加样式
  :deep(.ant-tabs-tab) {
    .iconfont {
      margin-right: 8px;
      font-size: 16px;
      color: #8c8c8c;
    }

    &.ant-tabs-tab-active .iconfont {
      color: #1677ff;
    }
  }
}
</style>
