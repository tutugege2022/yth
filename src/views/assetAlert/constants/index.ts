// Asset Alert module constants and configurations
import type { SelectOption } from '../types';

// Alert level options (alarmLevel) with type safety
export const ALERT_LEVEL_OPTIONS: Array<{ value: string; labelKey: string }> = [
  { value: '', labelKey: 'assetAlert.search.all' },
  { value: '一般', labelKey: 'assetAlert.alertTypes.general' },
  { value: '重要', labelKey: 'assetAlert.alertTypes.important' },
  { value: '严重', labelKey: 'assetAlert.alertTypes.critical' },
];

// Alert metric options (metricType) with type safety
export const ALERT_METRIC_OPTIONS: Array<{ value: string; labelKey: string }> = [
  { value: '', labelKey: 'assetAlert.search.all' },
  { value: 'host', labelKey: 'assetAlert.alertMetrics.host' },
  { value: 'memory', labelKey: 'assetAlert.alertMetrics.memory' },
  { value: 'cpu', labelKey: 'assetAlert.alertMetrics.cpu' },
  { value: 'disk', labelKey: 'assetAlert.alertMetrics.disk' },
  { value: 'temperature', labelKey: 'assetAlert.alertMetrics.temperature' },
  { value: 'power', labelKey: 'assetAlert.alertMetrics.power' },
];

// Alert rule options (rule) - fixed without i18n as per requirements
export const ALERT_RULE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: '所有' },
  { value: '超过阈值', label: '超过阈值' },
  { value: '指标异常', label: '指标异常' },
];

// Table configuration
export const TABLE_CONFIG = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: ['10', '20', '50', '100'],
  SCROLL_X: 1200,
  ROW_KEY: 'alarmId',
} as const;

// Cache configuration
export const CACHE_CONFIG = {
  STATS_CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
  MAX_CACHE_SIZE: 100,
} as const;

// Export configuration
export const EXPORT_CONFIG = {
  CURRENT_PAGE_FILENAME: 'asset-alerts',
  ALL_DATA_FILENAME: 'asset-alerts-all',
  FILE_EXTENSION: '.xlsx',
} as const;

// Alert type colors for UI - Enhanced contrast for better distinction
export const ALERT_TYPE_COLORS = {
  general: {
    background: '#fadb14', // 更鲜明的黄色
    color: '#000',
    border: '#fff1b8',
  },
  important: {
    background: '#ff7a00', // 更鲜明的橙色
    color: '#fff',
    border: '#ffb366',
  },
  critical: {
    background: '#cf1322', // 更深的红色
    color: '#fff',
    border: '#ffa39e',
  },
} as const;

// Validation rules
export const VALIDATION_RULES = {
  MIN_PAGE: 1,
  MIN_PAGE_SIZE: 1,
  MAX_PAGE_SIZE: 1000,
  MAX_SEARCH_RESULTS: 10000,
} as const;

/**
 * Generate alert level options with internationalization
 * @param t - Translation function
 * @returns Array of select options
 */
export const getAlertLevelOptions = (t: (key: string) => string): SelectOption[] => {
  return ALERT_LEVEL_OPTIONS.map((option) => ({
    label: t(option.labelKey),
    value: option.value,
  }));
};

/**
 * Generate alert metric options with internationalization
 * @param t - Translation function
 * @returns Array of select options
 */
export const getAlertMetricOptions = (t: (key: string) => string): SelectOption[] => {
  return ALERT_METRIC_OPTIONS.map((option) => ({
    label: t(option.labelKey),
    value: option.value,
  }));
};

/**
 * Generate alert rule options (fixed without i18n)
 * @returns Array of select options
 */
export const getAlertRuleOptions = (): SelectOption[] => {
  return ALERT_RULE_OPTIONS.map((option) => ({
    label: option.label,
    value: option.value,
  }));
};

/**
 * Get alert type color configuration
 * @param type - Alert type
 * @returns Color configuration object
 */
export const getAlertTypeColor = (type: 'general' | 'important' | 'critical') => {
  return ALERT_TYPE_COLORS[type] || ALERT_TYPE_COLORS.general;
};

/**
 * Validate pagination parameters
 * @param page - Page number
 * @param size - Page size
 * @returns Validation result
 */
export const validatePagination = (page: number, size: number): boolean => {
  return (
    page >= VALIDATION_RULES.MIN_PAGE &&
    size >= VALIDATION_RULES.MIN_PAGE_SIZE &&
    size <= VALIDATION_RULES.MAX_PAGE_SIZE
  );
};
