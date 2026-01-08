export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

export interface PaginationParams {
  pageNum: number;
  pageSize: number;
}

export interface PaginationResponse<T> {
  list: T[];
  total: number;
  pageNum: number;
  pageSize: number;
}

// 资产工作台统计类型
export interface AssetWorkbenchTotal {
  total: number;
  monthlyGrowth: number; // 较上月百分比
}

export interface OsDistributionItem {
  quantity: number;
  proportion: string;
}

export interface AssetWorkbenchOs {
  Others: OsDistributionItem;
  Linux: OsDistributionItem;
  Windows: OsDistributionItem;
  Mac: OsDistributionItem;
}

// 新的资产状态分布接口返回结果
export interface AssetWorkbenchStatus {
  total: number;
  online: number; // 在线
  maintenance: number; // 维修中
  idle: number; // 闲置
  alarm: number; // 告警
  offline: number; // 离线
  reinstall: number; // 重装
}

export interface AssetWorkbenchAlert {
  total: number;
  general: number; // 一般警告
  important: number; // 重要警告
  serious: number; // 严重警告
}

export interface AssetWorkbenchType {
  total: number;
  Switch: number;
  Server: number;
  Security: number;
}

export interface AssetStatusItem {
  name: string;
  value: number;
}

// 移除旧的资产状态分布类型
// export interface AssetWorkbenchStatus {
//   status: AssetStatusItem[];
// }

// 主机列表相关类型定义
export interface HostDevice {
  id: string;
  name: string; // assetName
  ip: string;
  systemType: 'Windows' | 'Linux' | 'Mac' | 'Other';
  // Basic metrics
  temperature: number; // cpuTemperature
  voltage: number; // motherboardVoltage
  // Legacy percentage fields (will be mapped from new API)
  memory: number; // kept for compatibility
  cpu: number; // kept for compatibility
  fanStatus: 'normal' | 'warning' | 'critical';
  memoryUtilization: number; // kept for compatibility
  diskUsage: number; // percentage
  updateTime: string;
  remarks: string;
  // New API fields
  memoryTotal?: number; // GB
  cpuCores?: number;
  cpuUsage?: number; // %
  memoryUsage?: number; // %
  cpuTemperature?: number; // °C
  motherboardVoltage?: number; // V
  systemPowerConsumption?: number; // W
  networkInSpeed?: number; // Mbps
  networkOutSpeed?: number; // Mbps
}

export interface HostListQueryParams extends PaginationParams {
  systemType?: string;
  runningStatus?: string;
  deviceName?: string;
}

export interface HostListResponse extends PaginationResponse<HostDevice> {}

export interface DeleteHostParams {
  id: string;
}

// 资产告警相关类型定义
export interface AlertCountItem {
  count: number;
  yesterdayCount: number;
}

export interface AlertStatsData {
  general: AlertCountItem;
  important: AlertCountItem;
  serious: AlertCountItem;
  total: AlertCountItem;
}

export type AlarmLevel = '一般' | '重要' | '严重';

export interface AlertStat {
  type: AlarmLevel;
  count: number;
  change: number; // 百分比变化
  changeType: 'increase' | 'decrease';
}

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

export interface AlertQueryParams extends PaginationParams {
  alarmLevel?: string;
  rule?: string;
  metricType?: string;
  startTime?: string;
  endTime?: string;
  sortField?: string | null;
  sortOrder?: 'asc' | 'desc';
}

export interface AlertListResponse {
  total: number;
  records: AlertInfo[];
  pageNum: number;
  pageSize: number;
  size?: number;
  startRow?: number;
  endRow?: number;
  pages?: number;
  prePage?: number;
  nextPage?: number;
  isFirstPage?: boolean;
  isLastPage?: boolean;
  hasPreviousPage?: boolean;
  hasNextPage?: boolean;
  navigatePages?: number;
  navigatepageNums?: number[];
  navigateFirstPage?: number;
  navigateLastPage?: number;
}

export interface AlarmSetting {
  alarmConfId?: string;
  assetId: string;
  ipAddress: string;
  alarmHostOffline: boolean;
  alarmCpu: boolean;
  alarmMemory: boolean;
  alarmDisk: boolean;
  alarmTemp: boolean;
  alarmPowerConsump: boolean;
  alarmEnabled: boolean;
  lastUpdateTime?: string;
  remark?: string | null;
}

export interface AlarmSettingQueryParams extends PaginationParams {
  ipAddress?: string;
}

export interface AlarmSettingListResponse {
  records: AlarmSetting[];
  total: number;
  size: number;
  current?: number;
  pages: number;
}

export interface AlarmSettingUpdateParams {
  alarmConfId: string;
  assetId: string;
  alarmHostOffline: boolean;
  alarmCpu: boolean;
  alarmMemory: boolean;
  alarmDisk: boolean;
  alarmTemp: boolean;
  alarmPowerConsump: boolean;
  alarmEnabled: boolean;
  lastUpdateTime: string;
  remark: string;
  ipAddress: string;
  rule: string;
}

export interface AlarmSettingUpdateResponse {
  data: boolean;
}

// 驾驶舱相关类型定义
// 1. 已安全运行接口
export interface DashboardSafeOperation {
  data: number; // 已安全运行天数
}

// 2. 设备总数接口
export interface DashboardTotalDevices {
  total: number;
  monthlyGrowth: number;
  currentMonth: number;
}

// 3. 主机总数接口
export interface DashboardTotalHosts {
  total: number;
  monthlyGrowth: number;
  currentMonth: number;
}

// 4. 告警总数接口
export interface DashboardTotalAlerts {
  general: {
    percentChange: number;
    count: number;
    yesterdayCount: number;
  };
  important: {
    percentChange: number;
    count: number;
    yesterdayCount: number;
  };
  serious: {
    percentChange: number;
    count: number;
    yesterdayCount: number;
  };
  total: {
    percentChange: number;
    count: number;
    yesterdayCount: number;
  };
}

// 5. CPU核数总和接口
export interface DashboardCpuCores {
  data: number;
}

// 6. 总内存容量接口
export interface DashboardMemoryCapacity {
  averageMemory: number;
  totalMemory: number;
  [key: string]: number; // 其他服务器内存数据
}

// 7. 存储总量接口
export interface DashboardStorage {
  averageDisk: number;
  totalDisk: number;
  [key: string]: number; // 其他服务器磁盘数据
}

// 8. 系统统计接口（保留原有接口用于其他数据）
export interface DashboardSystemStats {
  totalCpuCores: number;
  totalMemoryCapacity: string;
  totalStorage: string;
  totalHosts: number;
  avgRoomTemperature: string;
  avgRoomHumidity: string;
}

// 9. 资产状态统计接口（由“在线率统计”变更）
export interface DashboardOnlineRate {
  labels: Record<string, string>; // 例如 { Switch: '交换机', Server: '服务器', Security: '防火墙' }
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

// 10. UPS监控接口
export interface UpsMonitoring {
  loadPower: number;
  inputVoltage: number;
  outputVoltage: number;
}

export interface DashboardUpsMonitoring {
  ups1: UpsMonitoring;
  ups2: UpsMonitoring;
}

// 11. 告警信息接口 - 更新为新的数据结构
export interface DashboardAlert {
  alarmId: string;
  assetId: string;
  ruleId: string;
  alarmTime: string;
  alarmContent: string;
  assetName: string;
  location: string;
  metricType: string;
  ruleName: string;
  alarmLevel: AlarmLevel;
  rule: string;
}

export interface DashboardAlertsResponse {
  total: number;
  records: DashboardAlert[];
  pageNum: number;
  pageSize: number;
  size: number;
  startRow: number;
  endRow: number;
  pages: number;
  prePage: number;
  nextPage: number;
  isFirstPage: boolean;
  isLastPage: boolean;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  navigatePages: number;
  navigatepageNums: number[];
  navigateFirstPage: number;
  navigateLastPage: number;
}

export interface PrometheusHostRecord {
  ip: string;
  assetName: string;
  remark: string;
  instance: string;
  osfamilyName: string;
  memoryUsage: number;
  memoryTotal: number;
  uptimeDays: number;
  load5: number;
  cpuUsage: number;
  cpuCores: number;
  cpuTemperature: number;
  motherboardVoltage: number;
  diskUsage: number;
  diskReadSpeed: number;
  diskWriteSpeed: number;
  diskIoWait: number;
  networkInSpeed: number; // Mbps
  networkOutSpeed: number; // Mbps
  delay: number; // 网络延迟
  tcpConnections: number;
  tcpTimeWait: number;
  healthScore: number | string;
  systemPowerConsumption: number;
  version: string;
  hostStatus: string; // 主机状态
}

export interface PrometheusHostListResponse {
  records: PrometheusHostRecord[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

// 网络拓扑图专用的主机列表响应接口
export interface TopoHostListResponse {
  records: PrometheusHostRecord[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

// 动环监控相关类型定义
export interface DhMonitorAlert {
  id: string;
  title: string;
  description: string;
  location: string;
  level: 'urgent' | 'important' | 'normal';
  time: string;
  status: 'active' | 'handled' | 'ignored';
}

export interface DhMonitorDeviceStats {
  onlineDevices: number;
  onlineDevicesChange: number;
  runningNormal: number;
  runningNormalStatus: 'good' | 'warning' | 'critical';
  maintenanceDevices: number;
  maintenanceStatus: 'planned' | 'emergency';
  faultyDevices: number;
  faultyStatus: 'needs_attention' | 'critical';
}

export interface DhMonitorUpsInfo {
  upsId: string;
  name: string;
  loadPower: number;
  inputVoltage: number;
  outputVoltage: number;
  batteryLevel: number;
  temperature: number;
  status: 'normal' | 'warning' | 'critical';
  lastUpdateTime: string;
}

export interface DhMonitorVideoStream {
  cameraId: string;
  name: string;
  streamUrl: string;
  status: 'online' | 'offline';
  resolution: string;
  fps: number;
}
