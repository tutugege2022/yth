<template>
  <div class="com-wrap-container">
    <!-- Page Header -->
    <PageHeader :title="t('hostList.title')" />

    <!-- 表格区域 -->
    <div class="table-section">
      <BaseTable
        :columns="columns"
        :data-source="hostList"
        :loading="loading"
        :show-search="true"
        :show-auto-refresh="true"
        :is-auto-refresh-enabled="isAutoRefreshEnabled"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        :scroll="{ y: 'calc(100vh - 320px)' }"
        row-key="id"
        size="middle"
        @search="handleSearch"
        @reset="handleReset"
        @manual-refresh="handleManualRefresh"
        @auto-refresh-toggle="toggleAutoRefresh"
        @table-change="handleTableChange"
      >
        <!-- 自定义搜索表单 -->
        <template #search-form>
          <a-form-item :label="t('hostList.search.systemType')">
            <a-select
              v-model:value="searchForm.operatingSystem"
              style="width: 160px"
              :placeholder="t('hostList.search.systemType')"
            >
              <a-select-option
                v-for="option in systemTypeOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </a-select-option>
            </a-select>
          </a-form-item>

          <a-form-item :label="t('hostList.search.deviceName')">
            <a-input
              v-model:value="searchForm.assetName"
              :placeholder="t('hostList.search.deviceName')"
              style="width: 220px"
              allow-clear
            />
          </a-form-item>
        </template>

        <!-- 序号列 -->
        <template #index="{ index }">
          <a-checkbox />
          {{ (currentPage - 1) * pageSize + index + 1 }}
        </template>

        <!-- 设备名称/IP -->
        <template #deviceName="{ record }">
          <DeviceIcon :name="record.name" :ip="record.ip" />
        </template>

        <!-- 操作系统 -->
        <template #systemType="{ record }">
          <SystemIcon :system-type="record.systemType" />
        </template>

        <!-- 内存（显示数值，不使用进度条） -->
        <template #memory="{ record }">
          <div>{{ record.memoryTotal }} GB</div>
        </template>

        <!-- CPU（显示数值，不使用进度条） -->
        <template #cpu="{ record }">
          <div>{{ record.cpuCores }} 核</div>
        </template>

        <!-- 温度 -->
        <template #temperature="{ record }">{{ record.temperature.toFixed(1) }}°C</template>

        <!-- 功耗 -->
        <template #power="{ record }">{{ record.systemPowerConsumption.toFixed(1) }}W</template>

        <!-- CPU负载率 -->
        <template #cpuUsage="{ record }">
          <ProgressBar :value="record.cpuUsage" />
        </template>

        <!-- 内存利用率 -->
        <template #memoryUtilization="{ record }">
          <ProgressBar :value="record.memoryUtilization" />
        </template>

        <!-- 磁盘使用率 -->
        <template #diskUsage="{ record }">
          <ProgressBar :value="record.diskUsage" />
        </template>

        <!-- 网络下载速率（保留2位小数） -->
        <template #networkInSpeed="{ record }">
          {{ (record.networkInSpeed || 0).toFixed(2) }} KB/s
        </template>

        <!-- 网络上传速率（保留2位小数） -->
        <template #networkOutSpeed="{ record }">
          {{ (record.networkOutSpeed || 0).toFixed(2) }} KB/s
        </template>
      </BaseTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useHostList } from './composables/useHostList';
import { getSystemTypeOptions } from './constants';
import { ProgressBar, SystemIcon, DeviceIcon } from './components';
import { PageHeader, BaseTable } from '@/components';

const { t } = useI18n();

// 使用主机列表composables
const {
  loading,
  hostList,
  total,
  currentPage,
  pageSize,
  searchForm,
  isAutoRefreshEnabled,
  handleSearch,
  handleReset,
  handlePageChange,
  handleManualRefresh,
  toggleAutoRefresh,
} = useHostList();

// 处理表格变化（分页、排序、筛选）
const handleTableChange = (pagination: any) => {
  handlePageChange(pagination.current, pagination.pageSize);
};

// 生成多语言选项
const systemTypeOptions = computed(() => getSystemTypeOptions(t));

// 表格列配置（按需求重新排序）
const columns = computed(() => [
  {
    title: '#',
    dataIndex: 'index',
    width: 60,
    fixed: 'left' as const,
    slots: { customRender: 'index' },
  },
  {
    title: t('hostList.table.deviceName'),
    dataIndex: 'deviceName',
    width: 220,
    fixed: 'left' as const,
    slots: { customRender: 'deviceName' },
  },
  {
    title: t('hostList.table.systemType'),
    dataIndex: 'systemType',
    width: 140,
    slots: { customRender: 'systemType' },
  },
  {
    title: t('hostList.table.memory'),
    dataIndex: 'memory',
    width: 120,
    slots: { customRender: 'memory' },
  },
  { title: t('hostList.table.cpu'), dataIndex: 'cpu', width: 120, slots: { customRender: 'cpu' } },
  {
    title: t('hostList.table.temperature'),
    dataIndex: 'temperature',
    width: 100,
    slots: { customRender: 'temperature' },
  },
  {
    title: t('hostList.table.power'),
    dataIndex: 'power',
    width: 120,
    slots: { customRender: 'power' },
  },
  {
    title: t('hostList.table.cpuLoad'),
    dataIndex: 'cpuUsage',
    width: 120,
    slots: { customRender: 'cpuUsage' },
  },
  {
    title: t('hostList.table.memoryUtilization'),
    dataIndex: 'memoryUtilization',
    width: 140,
    slots: { customRender: 'memoryUtilization' },
  },
  {
    title: t('hostList.table.diskUsage'),
    dataIndex: 'diskUsage',
    width: 120,
    slots: { customRender: 'diskUsage' },
  },
  {
    title: t('hostList.table.networkInSpeed'),
    dataIndex: 'networkInSpeed',
    width: 160,
    slots: { customRender: 'networkInSpeed' },
  },
  {
    title: t('hostList.table.networkOutSpeed'),
    dataIndex: 'networkOutSpeed',
    width: 160,
    slots: { customRender: 'networkOutSpeed' },
  },
]);
</script>

<style scoped>
:deep(.ant-card-head-title) {
  font-size: 18px;
  font-weight: 600;
  color: #262626;
}
:deep(.ant-table-thead > tr > th) {
  background-color: #fafafa;
  font-weight: 600;
  color: #262626;
}
:deep(.ant-table-tbody > tr:hover > td) {
  background-color: #f5f5f5;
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
