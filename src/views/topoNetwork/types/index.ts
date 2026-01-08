// 拓扑图类型
export type TopoType = 'server' | 'network' | 'port';

// 设备状态
export type DeviceStatus = 'online' | 'alarm' | 'offline' | 'idle' | 'maintenance' | 'reinstall';

// 筛选条件 - 在线状态包含 online 和 warning
export type FilterStatus = 'all' | 'online' | 'offline';

// 图例项
export interface LegendItem {
  key: string;
  label: string;
  color: string;
  dot: string;
  status: DeviceStatus;
}

// 拓扑节点
export interface TopoNode {
  id: string;
  name: string;
  ip?: string;
  status: DeviceStatus;
  type: string;
  x: number;
  y: number;
  latency?: number;
}

// 拓扑连接
export interface TopoConnection {
  id: string;
  source: string;
  target: string;
  status: DeviceStatus;
  latency?: string;
}

// 拓扑图数据
export interface TopoData {
  nodes: TopoNode[];
  connections: TopoConnection[];
  total: number;
}

// 拓扑图配置
export interface TopoConfig {
  type: TopoType;
  title: string;
  totalLabel: string;
  legendItems: LegendItem[];
}

// API响应类型
export interface TopoResponse {
  code: number;
  message: string;
  data: TopoData;
}

// 筛选参数
export interface TopoFilterParams {
  type: TopoType;
  status: FilterStatus;
}
