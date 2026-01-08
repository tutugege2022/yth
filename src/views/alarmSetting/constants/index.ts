import type { AlarmSwitchType } from '../types';

/**
 * 告警开关配置
 */
export const ALARM_SWITCH_CONFIG: Record<
  AlarmSwitchType,
  {
    key: AlarmSwitchType;
    labelKey: string;
    width: number;
  }
> = {
  alarmHostOffline: {
    key: 'alarmHostOffline',
    labelKey: 'alarmSetting.table.hostOfflineAlarm',
    width: 140,
  },
  alarmCpu: {
    key: 'alarmCpu',
    labelKey: 'alarmSetting.table.cpuAlarm',
    width: 120,
  },
  alarmMemory: {
    key: 'alarmMemory',
    labelKey: 'alarmSetting.table.memoryAlarm',
    width: 120,
  },
  alarmDisk: {
    key: 'alarmDisk',
    labelKey: 'alarmSetting.table.diskAlarm',
    width: 120,
  },
  alarmTemp: {
    key: 'alarmTemp',
    labelKey: 'alarmSetting.table.temperatureAlarm',
    width: 140,
  },
  alarmPowerConsump: {
    key: 'alarmPowerConsump',
    labelKey: 'alarmSetting.table.powerAlarm',
    width: 120,
  },
  alarmEnabled: {
    key: 'alarmEnabled',
    labelKey: 'alarmSetting.table.enabled',
    width: 120,
  },
};

/**
 * 默认分页配置
 */
export const DEFAULT_PAGINATION = {
  current: 1,
  pageSize: 10,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: true,
};

/**
 * 表格配置
 */
export const TABLE_CONFIG = {
  rowKey: 'alarmConfId',
  size: 'middle' as const,
  pagination: false,
};

/**
 * 错误消息配置
 */
export const ERROR_MESSAGES = {
  FETCH_FAILED: '获取告警配置失败',
  UPDATE_FAILED: '更新失败',
  UPDATE_SUCCESS: '更新成功',
} as const;

/**
 * 加载状态配置
 */
export const LOADING_CONFIG = {
  DEBOUNCE_DELAY: 300,
  MIN_LOADING_TIME: 500,
} as const;
