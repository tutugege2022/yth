// Dashboard page data type definitions
import type { DashboardAlert as ApiDashboardAlert } from '@/types/api';

// Statistics data
export interface DashboardStatsData {
  safeOperationDays: number;
  totalDevices: number;
  totalAlerts: number;
  totalCpuCores: number;
  totalMemoryCapacity: string;
  totalStorage: string;
  totalHosts: number;
  avgRoomTemperature: string;
  avgRoomHumidity: string;
}

// 资产状态统计数据（由在线率统计重命名）
export interface OnlineRateData {
  labels: Record<string, string>;
  stats: Record<
    string,
    Array<{
      online: number | string;
      offline: number | string;
      idle: number | string;
      maintenance: number | string;
      reinstall: number | string;
    }>
  >;
}

// UPS data
export interface UpsData {
  ups1: {
    loadPower: number;
    inputVoltage: number;
    outputVoltage: number;
  };
  ups2: {
    loadPower: number;
    inputVoltage: number;
    outputVoltage: number;
  };
}

// Alert data - 基于 API 类型，添加可选的序号字段
export interface DashboardAlert extends ApiDashboardAlert {
  serialNo?: number; // 可选的序号字段
}

// Dashboard page state
export interface DashboardState {
  statsData: DashboardStatsData;
  onlineRateData: OnlineRateData;
  upsData: UpsData;
  alertData: DashboardAlert[];
  loading: boolean;
  error: string | null;
}
