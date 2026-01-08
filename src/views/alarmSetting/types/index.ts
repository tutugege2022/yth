import type { AlarmSetting } from '@/types/api';
import type { Ref } from 'vue';

/**
 * 告警开关类型
 */
export type AlarmSwitchType =
  | 'alarmHostOffline'
  | 'alarmCpu'
  | 'alarmMemory'
  | 'alarmDisk'
  | 'alarmTemp'
  | 'alarmPowerConsump'
  | 'alarmEnabled';

/**
 * 表格列配置类型
 */
export interface TableColumn {
  title: string;
  dataIndex: string;
  width: number;
  slots?: { customRender: string };
  customRender?: (params: any) => any;
  sorter?: (a: any, b: any) => number | boolean;
  defaultSortOrder?: 'ascend' | 'descend';
}

/**
 * 搜索表单类型
 */
export interface SearchForm {
  ipAddress: string;
}

/**
 * 分页参数类型
 */
export interface PaginationParams {
  current: number;
  pageSize: number;
  total: number;
}

/**
 * 告警设置页面状态类型
 */
export interface AlarmSettingState {
  loading: Ref<boolean>;
  alarmList: Ref<AlarmSetting[]>;
  total: Ref<number>;
  currentPage: Ref<number>;
  pageSize: Ref<number>;
  searchForm: SearchForm;
}

/**
 * 告警设置页面操作类型
 */
export interface AlarmSettingActions {
  handleSearch: () => void;
  handlePageChange: (page: number, size: number) => void;
  handleSwitch: (record: AlarmSetting, key: AlarmSwitchType, value: boolean) => Promise<void>;
  handleStopAllAlarms: (record: AlarmSetting, enableAll: boolean) => Promise<void>;
  handleRefresh: () => void;
  areAllAlarmsClosed: (record: AlarmSetting) => boolean;
}

/**
 * 告警设置页面返回值类型
 */
export interface UseAlarmSettingReturn extends AlarmSettingState, AlarmSettingActions {}
