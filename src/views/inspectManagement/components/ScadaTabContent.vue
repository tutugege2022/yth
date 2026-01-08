<template>
  <div class="scada-tab-content">
    <!-- Scada子tab -->
    <a-tabs v-model:active-key="activeScadaTab" class="scada-sub-tabs">
      <!-- Scada实时服务器检查 -->
      <a-tab-pane key="realtime">
        <template #tab>
          <span class="iconfont icon-diannao"></span>
          <span>{{ t('inspect.scada.realtime') }}</span>
        </template>
        <InspectTabContent
          type="scada-realtime"
          :title="t('inspect.scada.realtime')"
          :total-label="t('inspect.scada.realtimeTotal')"
          :legend-items="scadaLegendItems"
        />
      </a-tab-pane>

      <!-- Scada通讯服务器检查 -->
      <a-tab-pane key="communication">
        <template #tab>
          <span class="iconfont icon-huxiangguanzhu"></span>
          <span>{{ t('inspect.scada.communication') }}</span>
        </template>
        <InspectTabContent
          type="scada-communication"
          :title="t('inspect.scada.communication')"
          :total-label="t('inspect.scada.communicationTotal')"
          :legend-items="scadaLegendItems"
        />
      </a-tab-pane>

      <!-- Scada通讯状态检查 -->
      <a-tab-pane key="status">
        <template #tab>
          <span class="iconfont icon-a-4Gxinhao-12"></span>
          <span>{{ t('inspect.scada.status') }}</span>
        </template>
        <InspectTabContent
          type="scada-status"
          :title="t('inspect.scada.status')"
          :total-label="t('inspect.scada.statusTotal')"
          :legend-items="scadaLegendItems"
        />
      </a-tab-pane>

      <!-- Scada日常维护工作 -->
      <a-tab-pane key="maintenance">
        <template #tab>
          <span class="iconfont icon-weihu"></span>
          <span>{{ t('inspect.scada.maintenance') }}</span>
        </template>
        <InspectTabContent
          type="scada-maintenance"
          :title="t('inspect.scada.maintenance')"
          :total-label="t('inspect.scada.maintenanceTotal')"
          :legend-items="scadaLegendItems"
        />
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import InspectTabContent from './InspectTabContent.vue';
import type { LegendItem } from '../types';

const { t } = useI18n();

// 当前激活的Scada子tab
const activeScadaTab = ref('realtime');

// Scada图例配置
const scadaLegendItems = computed<LegendItem[]>(() => [
  { label: t('inspect.legend.normal'), color: '#52c41a', icon: '✓' },
  { label: t('inspect.legend.abnormal'), color: '#ff4d4f', icon: '✗' },
  { label: t('inspect.legend.good'), color: '#1890ff', icon: '●' },
]);
</script>

<style scoped lang="less">
.scada-tab-content {
  padding: 10px 20px 0;
}

.scada-sub-tabs {
  :deep(.ant-tabs-nav-wrap) {
    padding-left: 0;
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

    // 为 Scada 通讯服务器 tab 页签的图标单独设置样式
    &:nth-child(1) .iconfont {
      position: relative;
      top: 1px;
    }
    &:nth-child(2) .iconfont {
      position: relative;
      top: 1px;
    }
    &:nth-child(3) .iconfont {
      margin-right: 4px;
      position: relative;
      top: 1px;
    }
  }
}
</style>
