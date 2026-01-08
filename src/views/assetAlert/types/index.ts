// Asset Alert module type definitions
import type { AlertQueryParams } from '@/types/api';
import type { Ref, ComputedRef } from 'vue';

// Alert type enumeration
export type AlertType = 'general' | 'important' | 'critical';

// Alert metric enumeration
export type AlertMetric = 'Host' | 'Memory' | 'CPU' | 'Disk' | 'Temperature' | 'Power';

// Alert rule enumeration
export type AlertRule = 'exceedsThreshold' | 'metricAnomaly';

// Change type enumeration
export type ChangeType = 'increase' | 'decrease';

// Alert statistics data
export interface AlertStat {
  type: AlertType;
  count: number;
  change: number;
  changeType: ChangeType;
}

// Alert information data - compatible with API types
export interface AlertInfo {
  alarmId: string;
  assetId: string;
  ruleId: string;
  alarmTime: string;
  alarmContent: string;
  assetName: string;
  location: string;
  metricType: string;
  ruleName: string;
  alarmLevel: string;
  rule: string;
  ipAddress: string;
}

// Select option interface
export interface SelectOption {
  label: string;
  value: string;
}

// Table column configuration
export interface TableColumn {
  title: string;
  dataIndex: string;
  width?: number;
  fixed?: 'left' | 'right';
  slots?: { customRender: string };
  sorter?: boolean;
  sortDirections?: ('ascend' | 'descend')[];
  defaultSortOrder?: 'ascend' | 'descend';
}

// Export result interface
export interface ExportResult {
  success: boolean;
  error?: string;
  filename?: string;
}

// Component props interfaces
export interface AlertStatCardProps {
  type: AlertType;
  count: number;
  change: number;
  changeType: ChangeType;
}

export interface AlertTypeTagProps {
  type: AlertType;
}

// Composable return interface
export interface UseAssetAlertReturn {
  loading: Ref<boolean>;
  alertStats: Ref<AlertStat[]>;
  alertList: Ref<AlertInfo[]>;
  total: Ref<number>;
  currentPage: Ref<number>;
  pageSize: Ref<number>;
  searchForm: AlertQueryParams;
  // Sorting state
  sortField: Ref<string | null>;
  sortOrder: Ref<'asc' | 'desc'>;
  handleSearch: () => void;
  handleExport: () => Promise<void>;
  handleExportAll: () => Promise<void>;
  handlePageChange: (page: number, size: number) => void;
  handleSortChange: (field: string, order?: 'asc' | 'desc') => void;
  handleAlert: (record: AlertInfo) => void;
  // Auto refresh
  isAutoRefreshEnabled: Ref<boolean>;
  startAutoRefresh: () => void;
  stopAutoRefresh: () => void;
  // AI对话相关
  aiChatVisible: Ref<boolean>;
  currentAlertInfo: Ref<AlertInfo | null>;
  closeAiChat: () => void;
  error: ComputedRef<string | null>;
  clearError: () => void;
  resetSearch: () => void;
  hasValidSearchParams: ComputedRef<boolean>;
}
