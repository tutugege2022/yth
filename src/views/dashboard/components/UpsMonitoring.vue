<template>
  <a-card class="chart-card" :title="$t('dashboard.upsMonitoring.title')">
    <a-tabs v-model:activeKey="activeUpsTab" class="ups-tabs">
      <a-tab-pane key="ups1" :tab="$t('dashboard.upsMonitoring.ups1')">
        <div class="ups-monitoring">
          <div class="progress-item" v-for="item in ups1Data" :key="item.key">
            <div class="progress-label">
              <span>{{ item.label }}</span>
              <span class="progress-value">{{ item.value }}%</span>
            </div>
            <a-progress
              :percent="item.value"
              :stroke-color="item.color"
              :show-info="false"
              size="small"
            />
          </div>
        </div>
      </a-tab-pane>
      <a-tab-pane key="ups2" :tab="$t('dashboard.upsMonitoring.ups2')">
        <div class="ups-monitoring">
          <div class="progress-item" v-for="item in ups2Data" :key="item.key">
            <div class="progress-label">
              <span>{{ item.label }}</span>
              <span class="progress-value">{{ item.value }}%</span>
            </div>
            <a-progress
              :percent="item.value"
              :stroke-color="item.color"
              :show-info="false"
              size="small"
            />
          </div>
        </div>
      </a-tab-pane>
    </a-tabs>
  </a-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { UpsData } from '../types';

interface Props {
  upsData: UpsData;
}

const props = defineProps<Props>();
const { t } = useI18n();

const activeUpsTab = ref('ups1');

// UPS data
const ups1Data = computed(() => [
  {
    key: 'loadPower',
    label: `${t('dashboard.upsMonitoring.loadPower')} (${t('dashboard.upsMonitoring.loadPowerTip')})`,
    value: props.upsData?.ups1?.loadPower,
    color: '#ff4d4f',
  },
  {
    key: 'inputVoltage',
    label: t('dashboard.upsMonitoring.inputVoltage'),
    value: props.upsData?.ups1?.inputVoltage,
    color: '#faad14',
  },
  {
    key: 'outputVoltage',
    label: t('dashboard.upsMonitoring.outputVoltage'),
    value: props.upsData?.ups1?.outputVoltage,
    color: '#52c41a',
  },
]);

const ups2Data = computed(() => [
  {
    key: 'loadPower',
    label: `${t('dashboard.upsMonitoring.loadPower')} (${t('dashboard.upsMonitoring.loadPowerTip')})`,
    value: props.upsData?.ups2?.loadPower,
    color: '#ff4d4f',
  },
  {
    key: 'inputVoltage',
    label: t('dashboard.upsMonitoring.inputVoltage'),
    value: props.upsData?.ups2?.inputVoltage,
    color: '#faad14',
  },
  {
    key: 'outputVoltage',
    label: t('dashboard.upsMonitoring.outputVoltage'),
    value: props.upsData?.ups2?.outputVoltage,
    color: '#52c41a',
  },
]);
</script>

<style scoped lang="less">
.chart-card {
  margin-bottom: 16px;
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

  .ups-tabs {
    :deep(.ant-tabs-tab) {
      padding: 8px 16px;
      margin-right: 8px;
      border-radius: 4px;
      background-color: #f5f5f5;
      border: none;

      &.ant-tabs-tab-active {
        color: white;
      }
    }

    .ups-monitoring {
      .progress-item {
        margin-bottom: 16px;

        .progress-label {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
          font-size: 12px;
          color: #595959;

          .progress-value {
            font-weight: bold;
            color: #262626;
          }
        }
      }
    }
  }
}
</style>
