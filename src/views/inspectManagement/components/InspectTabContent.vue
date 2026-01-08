<template>
  <div class="inspect-tab-content">
    <!-- 搜索区域 -->
    <div class="search-section">
      <div class="search-header">
        <h3 class="section-title">{{ t('inspect.records') }}</h3>
      </div>
      <div class="search-form">
        <a-form layout="inline" :model="searchForm">
          <a-form-item :label="t('inspect.search.dateRange')">
            <a-range-picker
              v-model:value="searchForm.dateRange"
              :placeholder="['开始日期', '结束日期']"
              style="width: 240px"
              format="YYYY-MM-DD"
              valueFormat="YYYY-MM-DD"
            />
          </a-form-item>
          <a-form-item :label="t('inspect.search.keyword')">
            <a-input
              v-model:value="searchForm.keyword"
              :placeholder="t('inspect.search.keywordPlaceholder')"
              style="width: 200px"
              allow-clear
            >
              <template #prefix>
                <SearchOutlined />
              </template>
            </a-input>
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button type="primary" @click="handleSearch">
                {{ t('inspect.search.search') }}
              </a-button>
              <a-button @click="handleReset">
                {{ t('inspect.search.reset') }}
              </a-button>
            </a-space>
          </a-form-item>
        </a-form>
        <div class="action-buttons">
          <a-button type="primary" @click="handleCreate">
            <PlusOutlined />
            {{ t('inspect.create') }}
          </a-button>
        </div>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="table-section">
      <a-table
        :columns="columns"
        :data-source="records || []"
        :loading="loading"
        :pagination="false"
        :scroll="{ x: 800 }"
        row-key="id"
        size="middle"
      >
        <!-- 标题列 -->
        <template #title="{ record }">
          <a-button
            type="link"
            size="small"
            v-if="record && record.title"
            @click="handleViewDetail(record)"
          >
            {{ record.title }}
          </a-button>
          <span v-else-if="record" class="text-muted">
            {{ record.title || '-' }}
          </span>
        </template>
        <!-- 操作列 -->
        <template #action="{ record }">
          <a-space v-if="record">
            <a-button type="link" size="small" @click="handleEdit(record)">
              {{ t('inspect.action.edit') }}
            </a-button>
            <a-button
              type="link"
              size="small"
              :loading="downloadingIds.has(record.id)"
              @click="handleDownload(record)"
            >
              <DownloadOutlined v-if="!downloadingIds.has(record.id)" />
              {{ t('inspect.action.download') }}
            </a-button>
          </a-space>
        </template>
      </a-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <a-pagination
          v-model:current="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :show-size-changer="true"
          :show-quick-jumper="true"
          :show-total="
            (total: number) => t('inspect.pagination.total', { total, pageSize: pageSize })
          "
          @change="handlePageChange"
          @show-size-change="handlePageChange"
        />
      </div>
    </div>

    <!-- 新建/编辑弹窗 -->
    <InspectModal
      v-model:visible="modalVisible"
      :title="modalTitle"
      :mode="modalMode"
      :form-data="formData"
      :report-id="currentRecord?.id"
      :type="props.type"
      :dynamic-form-rows="dynamicFormRows"
      :meta-data-loading="metaDataLoading"
      :on-add-row="addMaintenanceRow"
      @close="handleCloseModal"
      @submit="onModalSubmit"
    />

    <!-- 详情弹窗 -->
    <InspectDetailModal
      v-model:visible="detailModalVisible"
      :record-id="detailRecordId"
      :type="props.type"
      :record-title="detailRecordTitle"
      @close="handleCloseDetailModal"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { message } from 'ant-design-vue';
import { SearchOutlined, PlusOutlined, DownloadOutlined } from '@ant-design/icons-vue';
import { useInspectManagement } from '../composables/useInspectManagement';
import { getNetworkColumns, getMeetingColumns, getScadaColumns } from '../constants';
import { downloadInspectReport } from '@/utils/exportUtils';
import { downloadReport, getTableIdByType } from '@/api/modules/inspectManagement';
import InspectModal from './InspectModal.vue';
import InspectDetailModal from './InspectDetailModal.vue';
import type { InspectType, LegendItem } from '../types';

interface Props {
  type: InspectType;
  title: string;
  totalLabel: string;
  legendItems: LegendItem[];
}

const props = defineProps<Props>();

const { t } = useI18n();

// 下载状态管理
const downloadingIds = ref<Set<string>>(new Set());

// 详情弹窗状态管理
const detailModalVisible = ref(false);
const detailRecordId = ref<string>('');
const detailRecordTitle = ref<string>('');

// 使用巡检管理composables
const {
  loading,
  records,
  total,
  currentPage,
  pageSize,
  searchForm,
  modalVisible,
  modalTitle,
  modalMode,
  formData,
  currentRecord,
  dynamicFormRows,
  metaDataLoading,
  addMaintenanceRow,
  fetchRecords,
  handleSearch,
  handleReset,
  handlePageChange,
  handleCreate,
  handleEdit,
  handleCloseModal,
} = useInspectManagement(props.type);

// 表格列配置
const columns = computed(() => {
  // 添加防护检查
  if (!props.type) {
    console.error('columns: props.type is null or undefined');
    return [];
  }

  console.log('columns: props.type =', props.type);

  if (props.type === 'network') {
    return getNetworkColumns();
  } else if (props.type === 'meeting') {
    return getMeetingColumns();
  } else if (props.type.startsWith('scada-')) {
    return getScadaColumns(props.type);
  }
  return getNetworkColumns();
});

// 初始化
onMounted(() => {
  fetchRecords();
});

// 保存成功后刷新列表
const onModalSubmit = () => {
  fetchRecords();
};

// 查看详情
const handleViewDetail = (record: any) => {
  if (!record || !record.id) {
    message.error('记录数据异常，无法查看详情');
    return;
  }

  detailRecordId.value = record.id;
  detailRecordTitle.value = record.title || '';
  detailModalVisible.value = true;
};

// 关闭详情弹窗
const handleCloseDetailModal = () => {
  detailModalVisible.value = false;
  detailRecordId.value = '';
  detailRecordTitle.value = '';
};

// 下载报告
const handleDownload = async (record: any) => {
  if (!record || !record.id) {
    message.error('报告数据不存在或ID缺失');
    return;
  }

  // 添加下载状态
  downloadingIds.value.add(record.id);

  try {
    // 获取当前tab对应的tableId
    const tableId = getTableIdByType(props.type);
    if (!tableId) {
      message.error('无法获取表格ID');
      return;
    }

    // 生成文件名：使用记录的title字段 + .xlsx扩展名
    const filename = record.title ? `${record.title}.xlsx` : `inspect-report-${record.id}.xlsx`;

    // 调用下载方法
    const result = await downloadInspectReport(downloadReport, tableId, record.id, filename);

    if (result.success) {
      message.success('下载成功');
    } else {
      message.error(result.error || '下载失败');
    }
  } catch (error) {
    console.error('下载失败:', error);
    message.error('下载失败，请重试');
  } finally {
    // 移除下载状态
    downloadingIds.value.delete(record.id);
  }
};
</script>

<style scoped>
.inspect-tab-content {
  padding: 24px;
}

.search-section {
  margin-bottom: 24px;
}

.search-header {
  margin-bottom: 16px;
}

.section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #262626;
}

.search-form {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.pagination-wrapper {
  margin-top: 16px;
  text-align: right;
}

:deep(.ant-form-item-label > label) {
  font-weight: 500;
  color: #262626;
}

:deep(.ant-select-selector) {
  border-radius: 6px;
}

:deep(.ant-input) {
  border-radius: 6px;
}

:deep(.ant-btn) {
  border-radius: 6px;
  font-weight: 500;
}

:deep(.ant-table-thead > tr > th) {
  background-color: #fafafa;
  font-weight: 600;
  color: #262626;
}

:deep(.ant-table-tbody > tr:hover > td) {
  background-color: #f5f5f5;
}

:deep(.ant-pagination-item) {
  border-radius: 6px;
}

:deep(.ant-pagination-prev),
:deep(.ant-pagination-next) {
  border-radius: 6px;
}

.text-muted {
  color: #999;
  font-style: italic;
}
</style>
