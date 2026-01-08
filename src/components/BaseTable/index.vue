<template>
  <div class="base-table">
    <!-- 搜索区域 -->
    <div v-if="showSearch" class="search-section">
      <a-form layout="inline" :model="searchForm" class="search-form">
        <slot name="search-form" />
        <a-form-item>
          <a-space>
            <a-button type="primary" @click="handleSearch" :loading="loading">
              <template #icon>
                <SearchOutlined />
              </template>
              {{ searchButtonText || t('common.search') }}
            </a-button>
            <a-button v-if="showReset" @click="handleReset">
              {{ resetButtonText || t('common.reset') }}
            </a-button>
            <a-button v-if="showAutoRefresh" :loading="loading" @click="handleManualRefresh">
              <template #icon>
                <ReloadOutlined />
              </template>
              {{ t('common.refresh') }}
            </a-button>
            <a-button
              v-if="showAutoRefresh"
              :type="isAutoRefreshEnabled ? 'primary' : 'default'"
              @click="handleAutoRefreshToggle"
            >
              <template #icon>
                <SyncOutlined :spin="isAutoRefreshEnabled" />
              </template>
              {{
                isAutoRefreshEnabled ? t('common.stopAutoRefresh') : t('common.startAutoRefresh')
              }}
            </a-button>
            <!-- 导出功能 -->
            <a-dropdown v-if="showExport" class="export-btn">
              <a-button>
                {{ exportButtonText || t('common.export') }}
                <DownOutlined />
              </a-button>
              <template #overlay>
                <a-menu>
                  <a-menu-item @click="handleExportCurrent">
                    {{ exportCurrentText || t('common.exportCurrent') }}
                  </a-menu-item>
                  <a-menu-item @click="handleExportAll">
                    {{ exportAllText || t('common.exportAll') }}
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </a-space>
        </a-form-item>
      </a-form>
    </div>

    <!-- 工具栏区域 -->
    <div v-if="showToolbar" class="table-toolbar">
      <slot name="toolbar" />
    </div>

    <!-- 表格区域 -->
    <div class="table-section">
      <a-card :bordered="cardBordered" :class="cardClass">
        <div class="table-container">
          <a-table
            :columns="processedColumns"
            :data-source="dataSource"
            :loading="loading"
            :pagination="internalPagination"
            :scroll="scroll"
            :row-key="rowKey"
            :size="size"
            :class="tableClass"
            :row-class-name="rowClassName"
            @change="handleTableChange"
          >
            <!-- 序号列 -->
            <template v-if="showIndex" #index="{ index }">
              <span>{{ (currentPage - 1) * pageSize + index + 1 }}</span>
            </template>

            <!-- 动态插槽 - 支持新的 bodyCell 语法 -->
            <template v-for="(_, slotName) in $slots" :key="slotName" #[slotName]="slotProps">
              <slot :name="slotName" v-bind="slotProps" />
            </template>

            <!-- 支持新的 bodyCell 插槽语法 -->
            <template
              v-for="column in columnsWithSlots"
              :key="column.key || column.dataIndex"
              #[`bodyCell`]="{ column: col, record, index, text }"
            >
              <template
                v-if="col.key === (column.key || column.dataIndex) && column.slots?.customRender"
              >
                <slot
                  :name="column.slots.customRender"
                  :record="record"
                  :index="index"
                  :text="text"
                  :column="col"
                />
              </template>
            </template>
          </a-table>

          <!-- 外部自定义分页 -->
          <div
            v-if="showPagination && paginationPosition === 'external'"
            class="pagination-wrapper"
          >
            <a-pagination
              :current="currentPage"
              :page-size="pageSize"
              :total="total"
              :show-size-changer="showSizeChanger"
              :show-quick-jumper="showQuickJumper"
              :show-total="showTotal"
              :page-size-options="pageSizeOptions"
              @change="handlePageChange"
              @show-size-change="handlePageChange"
            />
          </div>
        </div>
      </a-card>
    </div>

    <!-- 错误信息显示 -->
    <div v-if="error && showError" class="error-section">
      <a-alert :message="error" type="error" show-icon closable @close="handleErrorClose" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { SearchOutlined, ReloadOutlined, SyncOutlined, DownOutlined } from '@ant-design/icons-vue';
import type { TableProps, TableColumnType } from 'ant-design-vue';

export interface BaseTableProps {
  // 数据相关
  dataSource: any[];
  columns: TableColumnType[];
  loading?: boolean;

  // 搜索相关
  showSearch?: boolean;
  searchTitle?: string;
  searchForm?: Record<string, any>;
  searchButtonText?: string;
  resetButtonText?: string;

  // 工具栏相关
  showToolbar?: boolean;
  showReset?: boolean;

  // 导出相关
  showExport?: boolean;
  exportButtonText?: string;
  exportCurrentText?: string;
  exportAllText?: string;

  // 分页相关
  currentPage?: number;
  pageSize?: number;
  total?: number;
  paginationPosition?: 'internal' | 'external';

  // 表格配置
  rowKey?: string | ((record: any) => string);
  size?: 'small' | 'middle' | 'default';
  scroll?: { x?: number | string; y?: number | string };
  showIndex?: boolean;
  cardBordered?: boolean;
  cardClass?: string;
  tableClass?: string;
  rowClassName?: string | ((record: any, index: number) => string);

  // 分页配置
  showPagination?: boolean;
  pageSizeOptions?: string[];
  showSizeChanger?: boolean;
  showQuickJumper?: boolean;
  showTotal?: (total: number, range: [number, number]) => string;

  // 自动刷新相关
  showAutoRefresh?: boolean;
  isAutoRefreshEnabled?: boolean;
  autoRefreshInterval?: number;

  // 错误处理
  error?: string | null;
  showError?: boolean;

  // 排序相关
  sortField?: string;
  sortOrder?: 'ascend' | 'descend' | undefined;
}

export interface BaseTableEmits {
  (e: 'search'): void;
  (e: 'refresh'): void;
  (e: 'reset'): void;
  (e: 'table-change', pagination: any, filters: any, sorter: any): void;
  (e: 'auto-refresh-toggle'): void;
  (e: 'manual-refresh'): void;
  (e: 'export-current'): void;
  (e: 'export-all'): void;
  (e: 'page-change', page: number, pageSize: number): void;
  (e: 'sort-change', field: string, order: 'asc' | 'desc' | undefined): void;
  (e: 'error-close'): void;
}

const props = withDefaults(defineProps<BaseTableProps>(), {
  loading: false,
  showSearch: true,
  searchTitle: '',
  searchForm: () => ({}),
  showToolbar: false,
  showReset: true,
  showExport: false,
  currentPage: 1,
  pageSize: 10,
  total: 0,
  paginationPosition: 'internal',
  rowKey: 'id',
  size: 'middle',
  showIndex: false,
  cardBordered: false,
  showPagination: true,
  pageSizeOptions: () => ['10', '20', '50', '100'],
  showSizeChanger: true,
  showQuickJumper: true,
  showAutoRefresh: false,
  isAutoRefreshEnabled: false,
  autoRefreshInterval: 30000,
  showError: true,
});

const emit = defineEmits<BaseTableEmits>();

const { t } = useI18n();

// 处理列配置，支持排序状态
const processedColumns = computed(() => {
  return props.columns.map((column) => {
    if (column.sorter && props.sortField && props.sortOrder) {
      return {
        ...column,
        sortOrder: column.dataIndex === props.sortField ? props.sortOrder : undefined,
      };
    }
    return column;
  });
});

// 获取有插槽的列配置
const columnsWithSlots = computed(() => {
  return props.columns.filter((column) => column.slots?.customRender);
});

// 计算内部分页配置
const internalPagination = computed(() => {
  if (!props.showPagination || props.paginationPosition === 'external') return false;

  return {
    current: props.currentPage,
    pageSize: props.pageSize,
    total: props.total,
    showSizeChanger: props.showSizeChanger,
    showQuickJumper: props.showQuickJumper,
    showTotal:
      props.showTotal ||
      ((total: number, range: [number, number]) =>
        `${t('common.total')} ${total} ${t('common.items')}，${t('common.current')} ${range[0]}-${range[1]}`),
    pageSizeOptions: props.pageSizeOptions,
  };
});

// 事件处理
const handleSearch = () => {
  emit('search');
};

const handleReset = () => {
  emit('reset');
};

const handleTableChange: TableProps['onChange'] = (pagination, filters, sorter) => {
  // 处理排序
  if (sorter && !Array.isArray(sorter) && sorter.field) {
    const field = String(sorter.field);
    const order =
      sorter.order === 'ascend' ? 'asc' : sorter.order === 'descend' ? 'desc' : undefined;
    emit('sort-change', field, order);
  }

  // 处理分页（仅内部分页时）
  if (
    props.paginationPosition === 'internal' &&
    pagination &&
    pagination.current &&
    pagination.pageSize
  ) {
    emit('page-change', pagination.current, pagination.pageSize);
  }

  emit('table-change', pagination, filters, sorter);
};

const handleManualRefresh = () => {
  emit('manual-refresh');
};

const handleAutoRefreshToggle = () => {
  emit('auto-refresh-toggle');
};

const handleExportCurrent = () => {
  emit('export-current');
};

const handleExportAll = () => {
  emit('export-all');
};

const handlePageChange = (page: number, pageSize: number) => {
  emit('page-change', page, pageSize);
};

const handleErrorClose = () => {
  emit('error-close');
};
</script>

<style scoped lang="less">
.base-table {
  display: flex;
  flex-direction: column;
  // height: 100%;

  .search-section {
    margin-bottom: 16px;
    flex-shrink: 0;
  }

  .export-btn {
    margin-left: 16px;
  }

  .table-toolbar {
    margin-bottom: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
  }

  .table-section {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;

    .table-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .pagination-wrapper {
      margin-top: 16px;
      text-align: right;
      flex-shrink: 0;
      padding-top: 16px;
      border-top: 1px solid #f0f0f0;
    }
  }

  .error-section {
    margin-top: 16px;
    flex-shrink: 0;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .base-table {
    .search-form {
      .ant-form-item {
        margin-bottom: 8px;
      }
    }

    .pagination-wrapper {
      text-align: center;
    }
  }
}

// 表格样式增强
:deep(.ant-table-thead > tr > th) {
  background-color: #fafafa;
  font-weight: 600;
  color: #262626;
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

:deep(.ant-pagination-item) {
  border-radius: 6px;
}

:deep(.ant-pagination-prev),
:deep(.ant-pagination-next) {
  border-radius: 6px;
}
</style>
