import type { AlarmSetting } from '@/types/api';
import type { AlarmSwitchType } from '../types';

/**
 * 判断是否所有告警均为关闭状态
 * @param record 告警设置记录
 * @returns 是否所有告警都关闭
 */
export function areAllAlarmsClosed(record: AlarmSetting): boolean {
  return (
    !record.alarmHostOffline &&
    !record.alarmCpu &&
    !record.alarmMemory &&
    !record.alarmDisk &&
    !record.alarmTemp &&
    !record.alarmPowerConsump
  );
}

/**
 * 构建告警更新参数
 * @param record 原始记录
 * @param key 要更新的字段
 * @param value 新值
 * @returns 更新参数
 */
export function buildUpdateParams(record: AlarmSetting, key: AlarmSwitchType, value: boolean) {
  return {
    alarmConfId: record.alarmConfId!,
    assetId: record.assetId,
    alarmHostOffline: key === 'alarmHostOffline' ? value : record.alarmHostOffline,
    alarmCpu: key === 'alarmCpu' ? value : record.alarmCpu,
    alarmMemory: key === 'alarmMemory' ? value : record.alarmMemory,
    alarmDisk: key === 'alarmDisk' ? value : record.alarmDisk,
    alarmTemp: key === 'alarmTemp' ? value : record.alarmTemp,
    alarmPowerConsump: key === 'alarmPowerConsump' ? value : record.alarmPowerConsump,
    alarmEnabled: key === 'alarmEnabled' ? value : record.alarmEnabled,
    lastUpdateTime: new Date().toISOString(),
    remark: record.remark || '',
    ipAddress: record.ipAddress,
    rule: '',
  };
}

/**
 * 构建批量更新告警参数
 * @param record 原始记录
 * @param enableAll 是否启用所有告警
 * @returns 更新参数
 */
export function buildBatchUpdateParams(record: AlarmSetting, enableAll: boolean) {
  return {
    alarmConfId: record.alarmConfId!,
    assetId: record.assetId,
    alarmHostOffline: enableAll,
    alarmCpu: enableAll,
    alarmMemory: enableAll,
    alarmDisk: enableAll,
    alarmTemp: enableAll,
    alarmPowerConsump: enableAll,
    alarmEnabled: record.alarmEnabled,
    lastUpdateTime: new Date().toISOString(),
    remark: record.remark || '',
    ipAddress: record.ipAddress,
    rule: '',
  };
}

/**
 * 防抖函数
 * @param func 要防抖的函数
 * @param delay 延迟时间
 * @returns 防抖后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number,
): (...args: Parameters<T>) => void {
  let timeoutId: number;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

/**
 * 验证IP地址格式
 * @param ip IP地址
 * @returns 是否有效
 */
export function isValidIpAddress(ip: string): boolean {
  if (!ip) return true; // 空值允许
  const ipRegex =
    /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return ipRegex.test(ip);
}

/**
 * 格式化时间
 * @param timeString 时间字符串
 * @returns 格式化后的时间
 */
export function formatTime(timeString: string): string {
  if (!timeString) return '';
  try {
    const date = new Date(timeString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch (error) {
    return timeString;
  }
}

/**
 * 将IPv4地址转换为可比较的数字（用于排序）
 * 非法或空IP将返回最大安全数，确保排序时排在末尾
 */
export function ipToNumber(ip: string): number {
  if (!ip) return Number.MAX_SAFE_INTEGER;
  const parts = ip.split('.');
  if (parts.length !== 4) return Number.MAX_SAFE_INTEGER;
  const nums = parts.map((part) => {
    const n = Number(part);
    return Number.isInteger(n) && n >= 0 && n <= 255 ? n : NaN;
  });
  if (nums.some((n) => Number.isNaN(n))) return Number.MAX_SAFE_INTEGER;
  return ((nums[0] * 256 + nums[1]) * 256 + nums[2]) * 256 + nums[3];
}
