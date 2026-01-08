import request from '../interceptor';
import type {
  DashboardTotalDevices,
  DashboardTotalHosts,
  DashboardTotalAlerts,
  DashboardMemoryCapacity,
  DashboardStorage,
  DashboardSystemStats,
  DashboardOnlineRate,
  DashboardUpsMonitoring,
  DashboardAlertsResponse,
} from '@/types/api';
import urls from '../urls';

// 1. 已安全运行接口
export const getDashboardSafeOperation = () => {
  return request<number>({
    url: urls.safeOperation,
    method: 'get',
  });
};

// 2. 设备总数接口
export const getDashboardTotalDevices = () => {
  return request<DashboardTotalDevices>({
    url: urls.totalDevices,
    method: 'get',
  });
};

// 3. 主机总数接口
export const getDashboardTotalHosts = () => {
  return request<DashboardTotalHosts>({
    url: urls.totalHosts,
    method: 'get',
  });
};

// 4. 告警总数接口
export const getDashboardTotalAlerts = () => {
  return request<DashboardTotalAlerts>({
    url: urls.totalAlerts,
    method: 'get',
  });
};

// 5. CPU核数总和接口
export const getDashboardCpuCores = () => {
  return request<number>({
    url: urls.totalCpuCores,
    method: 'get',
  });
};

// 6. 总内存容量接口
export const getDashboardMemoryCapacity = () => {
  return request<DashboardMemoryCapacity>({
    url: urls.totalMemoryCapacity,
    method: 'get',
  });
};

// 7. 存储总量接口
export const getDashboardStorage = () => {
  return request<DashboardStorage>({
    url: urls.totalStorage,
    method: 'get',
  });
};

// 8. 系统统计接口（保留原有接口用于其他数据）
export const getDashboardSystemStats = () => {
  return request<DashboardSystemStats>({
    url: urls.systemStats,
    method: 'get',
  });
};

// 9. 在线率统计接口
export const getDashboardOnlineRate = () => {
  return request<DashboardOnlineRate>({
    url: urls.onlineRate,
    method: 'get',
  });
};

// 10. UPS监控接口
export const getDashboardUpsMonitoring = () => {
  return request<DashboardUpsMonitoring>({
    url: urls.upsMonitoring,
    method: 'get',
  });
};

// 11. 告警信息接口 - 更新为新的接口地址
export const getDashboardAlerts = (params?: {
  startTime?: string;
  endTime?: string;
  pageNum?: number;
  pageSize?: number;
}) => {
  return request<DashboardAlertsResponse>({
    url: urls.alerts,
    method: 'get',
    params,
  });
};
