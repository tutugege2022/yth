<template>
  <div class="com-wrap-container">
    <!-- Page Header -->
    <PageHeader :title="$t('alarmSetting.title')" />
    <BaseTable
      :data-source="state.dataSource"
      :columns="tableColumns"
      :loading="state.loading"
      :current-page="state.currentPage"
      :page-size="state.pageSize"
      :total="state.total"
      :search-form="searchForm"
      :row-key="'alarmConfId'"
      :scroll="{ y: 'calc(100vh - 330px)' }"
      @search="handleSearch"
      @refresh="handleRefresh"
      @reset="handleReset"
      @table-change="handleTableChange"
    >
      <!-- 搜索表单插槽 -->
      <template #search-form>
        <a-form-item :label="t('alarmSetting.search.ip')">
          <a-input-search
            v-model:value="searchForm.ipAddress"
            :placeholder="t('alarmSetting.search.placeholder')"
            style="width: 240px"
            @search="handleSearch"
            @press-enter="handleSearch"
          />
        </a-form-item>
      </template>

      <!-- 表格列插槽 -->
      <template #alarmHostOffline="{ record }">
        <BaseSwitch
          :active="record.alarmHostOffline"
          :loading="state.loading"
          :on-text="t('alarmSetting.table.on')"
          :off-text="t('alarmSetting.table.off')"
          @change="(value) => handleSwitch(record, 'alarmHostOffline', value)"
        />
      </template>

      <template #alarmCpu="{ record }">
        <BaseSwitch
          :active="record.alarmCpu"
          :loading="state.loading"
          :on-text="t('alarmSetting.table.on')"
          :off-text="t('alarmSetting.table.off')"
          @change="(value) => handleSwitch(record, 'alarmCpu', value)"
        />
      </template>

      <template #alarmMemory="{ record }">
        <BaseSwitch
          :active="record.alarmMemory"
          :loading="state.loading"
          :on-text="t('alarmSetting.table.on')"
          :off-text="t('alarmSetting.table.off')"
          @change="(value) => handleSwitch(record, 'alarmMemory', value)"
        />
      </template>

      <template #alarmDisk="{ record }">
        <BaseSwitch
          :active="record.alarmDisk"
          :loading="state.loading"
          :on-text="t('alarmSetting.table.on')"
          :off-text="t('alarmSetting.table.off')"
          @change="(value) => handleSwitch(record, 'alarmDisk', value)"
        />
      </template>

      <template #alarmTemp="{ record }">
        <BaseSwitch
          :active="record.alarmTemp"
          :loading="state.loading"
          :on-text="t('alarmSetting.table.on')"
          :off-text="t('alarmSetting.table.off')"
          @change="(value) => handleSwitch(record, 'alarmTemp', value)"
        />
      </template>

      <template #alarmPowerConsump="{ record }">
        <BaseSwitch
          :active="record.alarmPowerConsump"
          :loading="state.loading"
          :on-text="t('alarmSetting.table.on')"
          :off-text="t('alarmSetting.table.off')"
          @change="(value) => handleSwitch(record, 'alarmPowerConsump', value)"
        />
      </template>

      <template #stopAllAlarms="{ record }">
        <BaseSwitch
          :active="!areAllAlarmsClosed(record)"
          :loading="state.loading"
          :on-text="t('alarmSetting.table.on')"
          :off-text="t('alarmSetting.table.off')"
          @change="(value) => handleStopAllAlarms(record, value)"
        />
      </template>

      <template #alarmEnabled="{ record }">
        <BaseSwitch
          :active="record.alarmEnabled"
          :loading="state.loading"
          :on-text="t('alarmSetting.table.enable')"
          :off-text="t('alarmSetting.table.disable')"
          @change="(value) => handleSwitch(record, 'alarmEnabled', value)"
        />
      </template>

      <template #lastUpdateTime="{ record }">
        <span>{{ formatTime(record.lastUpdateTime || '') }}</span>
      </template>
    </BaseTable>
  </div>
</template>
<script setup lang="ts">
import { PageHeader, BaseTable, BaseSwitch } from '@/components';
import { computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTableData, useApiRequest } from '@/composables';
import { TableColumnBuilder } from '@/utils';
import { getAlarmSettingList, updateAlarmSetting } from '@/api/modules/alarmSetting';
import type { AlarmSetting } from '@/types/api';
import type { AlarmSwitchType } from './types';
import { ALARM_SWITCH_CONFIG } from './constants';
import {
  formatTime,
  ipToNumber,
  areAllAlarmsClosed,
  buildUpdateParams,
  buildBatchUpdateParams,
} from './utils';

const { t } = useI18n();

// 使用公共组合式函数
const {
  state,
  searchForm,
  fetchData,
  handleSearch,
  handleRefresh,
  handleReset,
  handleTableChange,
} = useTableData<AlarmSetting>({
  fetchApi: getAlarmSettingList,
  defaultPageSize: 10,
  autoLoad: true,
  errorHandler: (error) => {
    console.error('告警设置加载失败:', error);
  },
  dataTransformer: (data) => data.records || [],
  totalTransformer: (data) => data.total || 0,
});

// 使用API请求组合式函数
const { request: updateRequest } = useApiRequest();

// 表格列配置
const tableColumns = computed(() => {
  return new TableColumnBuilder()
    .addIndex(t('alarmSetting.table.index'), 60, 'left')
    .addColumn('ipAddress', t('alarmSetting.table.ip'), {
      width: 120,
      sorter: (a: any, b: any) => ipToNumber(a.ipAddress) - ipToNumber(b.ipAddress),
      defaultSortOrder: 'ascend',
    })
    .addColumn('alarmHostOffline', t(ALARM_SWITCH_CONFIG.alarmHostOffline.labelKey), {
      width: ALARM_SWITCH_CONFIG.alarmHostOffline.width,
      slots: { customRender: 'alarmHostOffline' },
    })
    .addColumn('alarmCpu', t(ALARM_SWITCH_CONFIG.alarmCpu.labelKey), {
      width: ALARM_SWITCH_CONFIG.alarmCpu.width,
      slots: { customRender: 'alarmCpu' },
    })
    .addColumn('alarmMemory', t(ALARM_SWITCH_CONFIG.alarmMemory.labelKey), {
      width: ALARM_SWITCH_CONFIG.alarmMemory.width,
      slots: { customRender: 'alarmMemory' },
    })
    .addColumn('alarmDisk', t(ALARM_SWITCH_CONFIG.alarmDisk.labelKey), {
      width: ALARM_SWITCH_CONFIG.alarmDisk.width,
      slots: { customRender: 'alarmDisk' },
    })
    .addColumn('alarmTemp', t(ALARM_SWITCH_CONFIG.alarmTemp.labelKey), {
      width: ALARM_SWITCH_CONFIG.alarmTemp.width,
      slots: { customRender: 'alarmTemp' },
    })
    .addColumn('alarmPowerConsump', t(ALARM_SWITCH_CONFIG.alarmPowerConsump.labelKey), {
      width: ALARM_SWITCH_CONFIG.alarmPowerConsump.width,
      slots: { customRender: 'alarmPowerConsump' },
    })
    .addColumn('stopAllAlarms', t('alarmSetting.table.stopAllAlarms'), {
      width: 140,
      slots: { customRender: 'stopAllAlarms' },
    })
    .addColumn('alarmEnabled', t(ALARM_SWITCH_CONFIG.alarmEnabled.labelKey), {
      width: ALARM_SWITCH_CONFIG.alarmEnabled.width,
      slots: { customRender: 'alarmEnabled' },
    })
    .addColumn('lastUpdateTime', t('alarmSetting.table.updateTime'), {
      width: 180,
      slots: { customRender: 'lastUpdateTime' },
    })
    .build();
});

// 处理开关切换
const handleSwitch = async (record: AlarmSetting, key: AlarmSwitchType, value: boolean) => {
  if (!record.alarmConfId) {
    return;
  }

  try {
    await updateRequest(() => updateAlarmSetting(buildUpdateParams(record, key, value)), {
      showSuccess: true,
      successMessage: t('alarmSetting.message.updateSuccess'),
      errorMessage: t('alarmSetting.message.updateFail'),
    });

    // 刷新数据
    fetchData();
  } catch (error) {
    console.error('更新告警设置失败:', error);
  }
};

// 处理批量更新告警状态
const handleStopAllAlarms = async (record: AlarmSetting, enableAll: boolean) => {
  if (!record.alarmConfId) {
    return;
  }

  try {
    await updateRequest(() => updateAlarmSetting(buildBatchUpdateParams(record, enableAll)), {
      showSuccess: true,
      successMessage: t('alarmSetting.message.updateSuccess'),
      errorMessage: t('alarmSetting.message.updateFail'),
    });

    // 刷新数据
    fetchData();
  } catch (error) {
    console.error('批量更新告警设置失败:', error);
  }
};

// 页面初始化
onMounted(() => {
  fetchData();
});
</script>

<style scoped lang="less"></style>
