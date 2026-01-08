<template>
  <a-card class="alert-card">
    <template #title>
      <div class="alert-header">
        <div class="alert-title" @click="goToAssetAlert" title="点击查看资产告警">
          <BellOutlined class="alert-icon" />
          <span>{{ $t('dashboard.alertInfo.title') }}</span>
        </div>
      </div>
    </template>

    <BaseTable
      :columns="alertColumns"
      :data-source="alertDataWithIndex"
      :loading="false"
      :show-search="false"
      :show-toolbar="false"
      :show-pagination="false"
      :scroll="{ y: 'calc(100vh - 560px)' }"
      :row-key="(record: DashboardAlertWithIndex) => record.alarmId"
      size="small"
    >
      <template #bodyCell="{ column, record }: { column: any; record: DashboardAlertWithIndex }">
        <template v-if="column.key === 'serialNo'">
          {{ record.serialNo }}
        </template>
        <template v-else-if="column.key === 'metricType'">
          {{ $t(`dashboard.alertInfo.alertMetrics.${record.metricType}`) }}
        </template>
        <template v-else-if="column.key === 'alarmLevel'">
          <AlertTypeTag :type="record.alarmLevel" />
        </template>
        <template v-else-if="column.key === 'rule'">
          {{ record.rule }}
        </template>
        <template v-else-if="column.key === 'alarmTime'">
          {{ formatDateTime(record.alarmTime) }}
        </template>
      </template>
    </BaseTable>
  </a-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { BellOutlined } from '@ant-design/icons-vue';
import { BaseTable, AlertTypeTag } from '@/components';
import { formatDateTime } from '@/utils';
import type { DashboardAlert } from '@/types/api';

interface Props {
  alertData: DashboardAlert[];
}

const props = defineProps<Props>();
const { t } = useI18n();
const router = useRouter();

function goToAssetAlert() {
  router.push({ name: 'AssetAlert' });
}

// 添加序号的告警数据
interface DashboardAlertWithIndex extends DashboardAlert {
  serialNo: number;
}

// 处理告警数据，添加序号
const alertDataWithIndex = computed<DashboardAlertWithIndex[]>(() => {
  return props.alertData.map((alert, index) => ({
    ...alert,
    serialNo: index + 1,
  }));
});

// Alert table column configuration
const alertColumns = computed(() => [
  {
    title: t('dashboard.alertInfo.table.serialNo'),
    dataIndex: 'serialNo',
    key: 'serialNo',
    width: 60,
  },
  {
    title: t('dashboard.alertInfo.table.deviceName'),
    dataIndex: 'assetName',
    key: 'assetName',
    width: 120,
  },
  {
    title: t('dashboard.alertInfo.table.deviceLocation'),
    dataIndex: 'location',
    key: 'location',
    width: 120,
  },
  {
    title: t('dashboard.alertInfo.table.alertMetric'),
    dataIndex: 'metricType',
    key: 'metricType',
    width: 80,
  },
  {
    title: t('dashboard.alertInfo.table.alertType'),
    dataIndex: 'alarmLevel',
    key: 'alarmLevel',
    width: 100,
  },
  {
    title: t('dashboard.alertInfo.table.alertRule'),
    dataIndex: 'rule',
    key: 'rule',
    width: 100,
  },
  {
    title: t('dashboard.alertInfo.table.alertTime'),
    dataIndex: 'alarmTime',
    key: 'alarmTime',
    width: 150,
  },
]);

// removed inline tag color logic in favor of shared AlertTypeTag
</script>

<style scoped lang="less">
.alert-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  :deep(.ant-card-body) {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .alert-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .alert-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 18px;
      font-weight: 600;
      cursor: pointer;

      .alert-icon {
        color: #1890ff;
        font-size: 20px;
      }
    }
  }

  // 覆盖 BaseTable 内部的卡片样式，移除重复的卡片包装
  :deep(.base-table) {
    height: 100%;
    display: flex;
    flex-direction: column;

    .table-section {
      flex: 1;
      display: flex;
      flex-direction: column;

      .ant-card {
        height: 100%;
        display: flex;
        flex-direction: column;
        box-shadow: none;
        border: none;
        padding: 0;
      }

      .ant-card-body {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 16px 20px;
      }
    }
  }

  // 表格样式
  :deep(.ant-table) {
    height: 100%;
    display: flex;
    flex-direction: column;

    .ant-table-container {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .ant-table-content {
      flex: 1;
      overflow: auto;
    }

    .ant-table-thead > tr > th {
      background-color: #fafafa;
      font-weight: bold;
      font-size: 14px;
      padding: 12px 8px;
    }

    .ant-table-tbody > tr > td {
      padding: 12px 8px;
      font-size: 14px;
    }
  }

  .notification-methods {
    display: flex;
    gap: 6px;
    color: #8c8c8c;
    font-size: 14px;
  }
}
</style>
