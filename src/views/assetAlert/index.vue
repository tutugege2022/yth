<template>
  <div class="com-wrap-container">
    <!-- Page Header -->
    <PageHeader :title="$t('assetAlert.title')" />

    <!-- Alert statistics cards -->
    <div class="stats-section">
      <div class="stats-grid">
        <AlertStatCard
          v-for="stat in alertStats"
          :key="stat.type"
          :type="stat.type"
          :count="stat.count"
          :change="stat.change"
          :change-type="stat.changeType"
        />
      </div>
    </div>

    <!-- BaseTable 组件 -->
    <BaseTable
      :data-source="alertList"
      :columns="columns"
      :loading="loading"
      :current-page="currentPage"
      :page-size="pageSize"
      :total="total"
      :sort-field="sortField || undefined"
      :sort-order="sortOrder === 'asc' ? 'ascend' : sortOrder === 'desc' ? 'descend' : undefined"
      :error="error"
      :show-export="true"
      :pagination-position="'external'"
      :scroll="{ y: 'calc(100vh - 460px)' }"
      :row-key="'alarmId'"
      :size="'middle'"
      :table-class="'scrollable-table'"
      :card-bordered="false"
      :card-class="'table-card'"
      :search-button-text="t('assetAlert.search.query')"
      :reset-button-text="t('assetAlert.search.reset')"
      :export-button-text="t('assetAlert.search.export')"
      :export-current-text="t('assetAlert.search.exportCurrent')"
      :export-all-text="t('assetAlert.search.exportAll')"
      :show-total="
        (total: number) => t('assetAlert.pagination.total', { total, pageSize: pageSize })
      "
      :show-auto-refresh="false"
      @search="handleSearch"
      @reset="resetSearch"
      @export-current="handleExport"
      @export-all="handleExportAll"
      @page-change="handlePageChange"
      @sort-change="handleSortChange"
      @error-close="clearError"
    >
      <!-- 搜索表单插槽 -->
      <template #search-form>
        <a-form-item :label="t('assetAlert.search.alertType')">
          <a-select
            v-model:value="searchForm.alarmLevel"
            style="width: 120px"
            :placeholder="t('assetAlert.search.alertType')"
            allow-clear
          >
            <a-select-option
              v-for="option in alertLevelOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item :label="t('assetAlert.search.alertMetric')">
          <a-select
            v-model:value="searchForm.metricType"
            style="width: 120px"
            :placeholder="t('assetAlert.search.alertMetric')"
            allow-clear
          >
            <a-select-option
              v-for="option in alertMetricOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item :label="t('assetAlert.search.alertRule')">
          <a-select
            v-model:value="searchForm.rule"
            style="width: 120px"
            :placeholder="t('assetAlert.search.alertRule')"
            allow-clear
          >
            <a-select-option
              v-for="option in alertRuleOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item :label="t('assetAlert.search.alertTime')">
          <a-range-picker
            v-model:value="timeRange"
            :placeholder="[t('assetAlert.search.timeRange'), t('assetAlert.search.timeRange')]"
            style="width: 240px"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            @change="handleTimeRangeChange"
          />
        </a-form-item>
      </template>

      <!-- 表格列插槽 -->
      <template #assetName="{ record }">
        {{ record.assetName }}
      </template>

      <template #location="{ record }">
        {{ record.location }}
      </template>

      <template #ipAddress="{ record }">
        {{ record.ipAddress || '-' }}
      </template>

      <template #alarmLevel="{ record }">
        <AlertTypeTag :type="record.alarmLevel" />
      </template>

      <template #metricType="{ record }">
        {{ t(`assetAlert.alertMetrics.${record.metricType}`) }}
      </template>

      <template #rule="{ record }">
        {{ record.rule }}
      </template>

      <template #alarmTime="{ record }">
        {{ formatDateTime(record.alarmTime) }}
      </template>

      <template #actions="{ record }">
        <a-space>
          <a-button
            v-if="isToday(record.alarmTime)"
            type="link"
            size="small"
            @click="handleAlert(record)"
          >
            {{ t('assetAlert.table.handle') }}
          </a-button>
          <a-button v-else type="link" size="small" @click="handleViewDetail(record)">
            {{ t('assetAlert.table.detail') }}
          </a-button>
        </a-space>
      </template>
    </BaseTable>

    <!-- AI智能告警处理对话框 -->
    <AiChatModal
      v-model:visible="aiChatVisible"
      :alert-info="currentAlertInfo"
      @close="closeAiChat"
    />

    <!-- 告警详情查看对话框 -->
    <a-modal
      v-model:open="detailModalVisible"
      :title="t('assetAlert.detail.title')"
      width="800px"
      :footer="null"
      @cancel="closeDetailModal"
    >
      <div v-if="selectedAlertDetail" class="alert-detail-content">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h4 class="section-title">{{ t('assetAlert.detail.basicInfo') }}</h4>
          <a-descriptions :column="2" bordered>
            <a-descriptions-item :label="t('assetAlert.table.deviceName')">
              {{ selectedAlertDetail.assetName }}
            </a-descriptions-item>
            <a-descriptions-item :label="t('assetAlert.table.deviceLocation')">
              {{ selectedAlertDetail.location }}
            </a-descriptions-item>
            <a-descriptions-item :label="t('assetAlert.table.ipAddress')">
              {{ selectedAlertDetail.ipAddress || '-' }}
            </a-descriptions-item>
            <a-descriptions-item :label="t('assetAlert.table.alertType')">
              <AlertTypeTag :type="selectedAlertDetail.alarmLevel" />
            </a-descriptions-item>
            <a-descriptions-item :label="t('assetAlert.table.alertMetric')">
              {{ t(`assetAlert.alertMetrics.${selectedAlertDetail.metricType}`) }}
            </a-descriptions-item>
            <a-descriptions-item :label="t('assetAlert.table.alertRule')">
              {{ selectedAlertDetail.rule }}
            </a-descriptions-item>
            <a-descriptions-item :label="t('assetAlert.table.alertTime')" :span="2">
              {{ formatDateTime(selectedAlertDetail.alarmTime) }}
            </a-descriptions-item>
          </a-descriptions>
        </div>

        <!-- 告警详情 -->
        <div class="detail-section">
          <h4 class="section-title">{{ t('assetAlert.detail.alertDetails') }}</h4>
          <div class="alert-description">
            <p>
              <strong>{{ t('assetAlert.detail.description') }}：</strong>
            </p>
            <p>{{ selectedAlertDetail.description || t('assetAlert.detail.noDescription') }}</p>
          </div>
        </div>

        <!-- 处理记录 -->
        <div class="detail-section">
          <h4 class="section-title">{{ t('assetAlert.detail.handlingRecords') }}</h4>
          <div class="handling-records">
            <a-timeline>
              <a-timeline-item
                v-for="(record, index) in selectedAlertDetail.handlingRecords || []"
                :key="index"
                :color="record.status === 'resolved' ? 'green' : 'blue'"
              >
                <template #dot>
                  <ClockCircleOutlined />
                </template>
                <div class="timeline-content">
                  <div class="timeline-header">
                    <span class="record-status">{{ getStatusText(record.status) }}</span>
                    <span class="record-time">{{ formatDateTime(record.time) }}</span>
                  </div>
                  <div class="record-description">{{ record.description }}</div>
                  <div v-if="record.operator" class="record-operator">
                    {{ t('assetAlert.detail.operator') }}：{{ record.operator }}
                  </div>
                </div>
              </a-timeline-item>
              <a-timeline-item v-if="!selectedAlertDetail.handlingRecords?.length">
                <div class="no-records">
                  {{ t('assetAlert.detail.noHandlingRecords') }}
                </div>
              </a-timeline-item>
            </a-timeline>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>
<script setup lang="ts">
import { PageHeader, BaseTable } from '@/components';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { ClockCircleOutlined } from '@ant-design/icons-vue';
import { useAssetAlert } from './composables/useAssetAlert';
import { getAlertLevelOptions, getAlertMetricOptions, getAlertRuleOptions } from './constants';
import { AlertStatCard, AlertTypeTag } from './components';
import AiChatModal from './components/AiChatModal.vue';
import type { TableColumn } from './types';

const { t } = useI18n();

// Use asset alert composables
const {
  loading,
  alertStats,
  alertList,
  total,
  currentPage,
  pageSize,
  searchForm,
  sortField, // 当前排序字段
  sortOrder, // 当前排序顺序
  error,
  handleSearch,
  handleExport,
  handleExportAll,
  handlePageChange,
  handleSortChange,
  handleAlert,
  clearError,
  resetSearch,
  // AI对话相关
  aiChatVisible,
  currentAlertInfo,
  closeAiChat,
} = useAssetAlert();

// Time range for date picker
const timeRange = ref<[string, string] | null>(null);

// 详情弹窗相关
const detailModalVisible = ref(false);
const selectedAlertDetail = ref<any>(null);

// Generate multilingual options
const alertLevelOptions = computed(() => getAlertLevelOptions(t));
const alertMetricOptions = computed(() => getAlertMetricOptions(t));
const alertRuleOptions = computed(() => getAlertRuleOptions());

// Handle time range change
const handleTimeRangeChange = (dates: [string, string] | null) => {
  if (dates && dates.length === 2) {
    // 格式化日期为 YYYY-MM-DD 格式
    const formatDate = (date: string) => {
      try {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      } catch {
        return date;
      }
    };

    searchForm.startTime = formatDate(dates[0]);
    searchForm.endTime = formatDate(dates[1]);
  } else {
    searchForm.startTime = '';
    searchForm.endTime = '';
  }
};

// Format date time
const formatDateTime = (time: string): string => {
  try {
    return new Date(time).toLocaleString('zh-CN');
  } catch {
    return time;
  }
};

// 判断告警时间是否为当日
const isToday = (alarmTime: string): boolean => {
  try {
    const alarmDate = new Date(alarmTime);
    const today = new Date();

    return (
      alarmDate.getFullYear() === today.getFullYear() &&
      alarmDate.getMonth() === today.getMonth() &&
      alarmDate.getDate() === today.getDate()
    );
  } catch {
    return false;
  }
};

// 查看告警详情
const handleViewDetail = (record: any) => {
  // 模拟获取告警详情数据
  selectedAlertDetail.value = {
    ...record,
    description:
      record.alarmContent || '设备运行异常，需要及时处理。具体表现为CPU使用率过高，内存占用异常。',
    handlingRecords: [],
  };
  detailModalVisible.value = true;
};

// 关闭详情弹窗
const closeDetailModal = () => {
  detailModalVisible.value = false;
  selectedAlertDetail.value = null;
};

// 获取状态文本
const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    processing: t('assetAlert.detail.status.processing'),
    resolved: t('assetAlert.detail.status.resolved'),
    pending: t('assetAlert.detail.status.pending'),
    failed: t('assetAlert.detail.status.failed'),
  };
  return statusMap[status] || status;
};

// Table column configuration with sorting support
const columns = computed((): TableColumn[] => [
  {
    title: t('assetAlert.table.deviceName'),
    dataIndex: 'assetName',
    width: 150,
    fixed: 'left',
    slots: { customRender: 'assetName' },
    sorter: true,
    sortDirections: ['ascend', 'descend'],
  },
  {
    title: t('assetAlert.table.deviceLocation'),
    dataIndex: 'location',
    width: 150,
    slots: { customRender: 'location' },
    sorter: true,
    sortDirections: ['ascend', 'descend'],
  },
  {
    title: t('assetAlert.table.ipAddress'),
    dataIndex: 'ipAddress',
    width: 150,
    slots: { customRender: 'ipAddress' },
    sorter: true,
    sortDirections: ['ascend', 'descend'],
  },
  {
    title: t('assetAlert.table.alertType'),
    dataIndex: 'alarmLevel',
    width: 120,
    slots: { customRender: 'alarmLevel' },
    sorter: true,
    sortDirections: ['ascend', 'descend'],
  },
  {
    title: t('assetAlert.table.alertMetric'),
    dataIndex: 'metricType',
    width: 150,
    slots: { customRender: 'metricType' },
    sorter: true,
    sortDirections: ['ascend', 'descend'],
  },
  {
    title: t('assetAlert.table.alertRule'),
    dataIndex: 'rule',
    width: 120,
    slots: { customRender: 'rule' },
    sorter: true,
    sortDirections: ['ascend', 'descend'],
  },
  {
    title: t('assetAlert.table.alertTime'),
    dataIndex: 'alarmTime',
    width: 180,
    slots: { customRender: 'alarmTime' },
    sorter: true,
    sortDirections: ['ascend', 'descend'],
    defaultSortOrder: 'descend', // 默认按告警时间倒序排序
  },
  {
    title: t('assetAlert.table.operation'),
    dataIndex: 'actions',
    width: 120,
    fixed: 'right',
    slots: { customRender: 'actions' },
    // 操作列不需要排序
  },
]);
</script>

<style scoped>
.com-wrap-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.stats-section {
  margin-bottom: 16px;
  flex-shrink: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

/* 表格样式增强 */
.scrollable-table {
  flex: 1;
  overflow: hidden;
}

/* Text truncation */
.device-name,
.device-location {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 告警详情弹窗样式 */
.alert-detail-content {
  .detail-section {
    margin-bottom: 24px;

    &:last-child {
      margin-bottom: 0;
    }

    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #262626;
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid #f0f0f0;
    }
  }

  .alert-description {
    padding: 16px;
    background-color: #fafafa;
    border-radius: 6px;
    border-left: 4px solid #1677ff;

    p {
      margin: 0;
      line-height: 1.6;
      color: #595959;

      &:first-child {
        margin-bottom: 8px;
        color: #262626;
      }
    }
  }

  .handling-records {
    .timeline-content {
      .timeline-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;

        .record-status {
          font-weight: 500;
          color: #262626;
        }

        .record-time {
          font-size: 12px;
          color: #8c8c8c;
        }
      }

      .record-description {
        color: #595959;
        line-height: 1.5;
        margin-bottom: 4px;
      }

      .record-operator {
        font-size: 12px;
        color: #8c8c8c;
      }
    }

    .no-records {
      text-align: center;
      color: #8c8c8c;
      font-style: italic;
      padding: 20px 0;
    }
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .alert-detail-content {
    .detail-section {
      .section-title {
        font-size: 14px;
      }
    }

    .handling-records {
      .timeline-content {
        .timeline-header {
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
        }
      }
    }
  }
}
</style>
