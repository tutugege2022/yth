import type { TopoType, FilterStatus, DeviceStatus, LegendItem } from '../types';

// 拓扑图类型配置
export const TOPO_TYPES: Record<TopoType, string> = {
  server: '服务器',
  network: '网络',
  port: '端口',
};

// 筛选状态配置
export const FILTER_STATUS: Record<FilterStatus, string> = {
  all: '全部',
  online: '在线',
  offline: '已下线',
};

// 设备状态颜色
export const STATUS_COLORS = {
  online: '#1677ff',
  alarm: '#ff4d4f',
  offline: '#8c8c8c',
  idle: '#faad14',
  maintenance: '#fa541c',
  reinstall: '#f5222d',
};

// 图例配置
export const LEGEND_ITEMS: LegendItem[] = [
  {
    key: 'online',
    label: '在线',
    color: STATUS_COLORS.online,
    dot: '●',
    status: 'online',
  },
  {
    key: 'alarm',
    label: '告警',
    color: STATUS_COLORS.alarm,
    dot: '●',
    status: 'alarm',
  },
  {
    key: 'offline',
    label: '已下线',
    color: STATUS_COLORS.offline,
    dot: '●',
    status: 'offline',
  },
  {
    key: 'idle',
    label: '空闲',
    color: STATUS_COLORS.idle,
    dot: '●',
    status: 'idle',
  },
  {
    key: 'maintenance',
    label: '维护',
    color: STATUS_COLORS.maintenance,
    dot: '●',
    status: 'maintenance',
  },
  {
    key: 'reinstall',
    label: '重装',
    color: STATUS_COLORS.reinstall,
    dot: '●',
    status: 'reinstall',
  },
];

// 拓扑图配置
export const TOPO_CONFIG = {
  // 画布配置
  canvas: {
    width: 800,
    height: 600,
    padding: 20,
  },
  // 节点配置
  node: {
    radius: 30,
    fontSize: 12,
    strokeWidth: 2,
  },
  // 连接线配置
  connection: {
    strokeWidth: 2,
    strokeDasharray: '5,5',
  },
  // 动画配置
  animation: {
    duration: 300,
    easing: 'ease-in-out',
  },
};

import type { TopoData, TopoNode, TopoConnection } from '../types';
import type { PrometheusHostRecord } from '@/types/api';

// 数据转换函数：将接口数据转换为拓扑图数据格式
export const transformApiDataToTopoData = (
  apiData: PrometheusHostRecord[],
  type: 'server' | 'network' | 'port',
): TopoData => {
  const nodes: TopoNode[] = [];
  const connections: TopoConnection[] = [];
  let nodeIndex = 0;

  // 添加中心节点（云节点或路由器）
  const centerNode = {
    id: 'center',
    name: '', // 根据需求，服务器和网络拓扑图source节点名称为空
    status: 'online' as const,
    type,
    x: 400,
    y: 100,
  };
  nodes.push(centerNode);

  // 处理服务器数据
  apiData.forEach((host, index) => {
    nodeIndex++;
    const node = {
      id: `host_${index}`,
      name: host.ip, // 服务器名称为IP地址
      status: mapHostStatusToDeviceStatus(host.hostStatus || 'online'),
      // type: type === 'server' ? 'server' : type === 'network' ? 'server' : 'device',
      type,
      x: 200 + (index % 3) * 200, // 简单的网格布局
      y: 300 + Math.floor(index / 3) * 100,
    };
    nodes.push(node);

    // 添加连接
    const connection = {
      id: `conn_${index}`,
      source: 'center',
      target: `host_${index}`,
      status: mapHostStatusToDeviceStatus(host.hostStatus || 'online'),
      latency: getLatencyValue(host, type),
    };
    connections.push(connection);
  });

  return {
    total: nodes.length - 1, // 减去中心节点
    nodes,
    connections,
  };
};

// 映射主机状态到设备状态
const mapHostStatusToDeviceStatus = (hostStatus: string) => {
  const statusMap: Record<
    string,
    'online' | 'alarm' | 'offline' | 'idle' | 'maintenance' | 'reinstall'
  > = {
    online: 'online',
    offline: 'offline',
    alarm: 'alarm',
    idle: 'idle',
    maintenance: 'maintenance',
    reinstall: 'reinstall',
  };
  return statusMap[hostStatus] || 'online';
};

// 根据拓扑图类型获取延迟值
const getLatencyValue = (
  host: PrometheusHostRecord,
  type: 'server' | 'network' | 'port',
): string => {
  switch (type) {
    case 'server':
      // 服务器拓扑图显示上传速率和下载速率
      return host.delay.toFixed(1) || '0'; // 使用上传速率作为主要显示值
    case 'network':
      // 网络拓扑图显示网络延迟
      return `⬆️${host.networkOutSpeed.toFixed(0)}Kbps⬇️${host.networkInSpeed.toFixed(0)}Kbps`;
    default:
      return '';
  }
};

// 模拟数据配置
export const MOCK_DATA_CONFIG: Record<string, TopoData> = {
  server: {
    total: 8,
    nodes: [
      {
        id: 'cloud',
        name: '10.0.8.8',
        status: 'online' as DeviceStatus,
        type: 'cloud',
        x: 400,
        y: 100,
      },
      {
        id: 'server1',
        name: '10.0.4.12',
        status: 'online' as DeviceStatus,
        type: 'server',
        x: 200,
        y: 300,
      },
      {
        id: 'server2',
        name: '172.16.0.5',
        status: 'online' as DeviceStatus,
        type: 'server',
        x: 300,
        y: 300,
      },
      {
        id: 'server3',
        name: '192.168.31.193',
        status: 'alarm' as DeviceStatus,
        type: 'server',
        x: 400,
        y: 300,
      },
      {
        id: 'server4',
        name: '10.43.1.245',
        status: 'online' as DeviceStatus,
        type: 'server',
        x: 500,
        y: 300,
      },
      {
        id: 'server5',
        name: '192.168.31.94',
        status: 'alarm' as DeviceStatus,
        type: 'server',
        x: 600,
        y: 300,
      },
      {
        id: 'server6',
        name: '192.168.1.100',
        status: 'offline' as DeviceStatus,
        type: 'server',
        x: 350,
        y: 400,
      },
      {
        id: 'server7',
        name: '10.0.0.50',
        status: 'offline' as DeviceStatus,
        type: 'server',
        x: 450,
        y: 400,
      },
    ],
    connections: [
      {
        id: 'conn1',
        source: 'cloud',
        target: 'server1',
        status: 'online' as DeviceStatus,
        latency: '18',
      },
      {
        id: 'conn2',
        source: 'cloud',
        target: 'server2',
        status: 'online' as DeviceStatus,
        latency: '89',
      },
      {
        id: 'conn3',
        source: 'cloud',
        target: 'server3',
        status: 'alarm' as DeviceStatus,
        latency: '120',
      },
      {
        id: 'conn4',
        source: 'cloud',
        target: 'server4',
        status: 'online' as DeviceStatus,
        latency: '1209',
      },
      {
        id: 'conn5',
        source: 'cloud',
        target: 'server5',
        status: 'alarm' as DeviceStatus,
        latency: '21',
      },
      {
        id: 'conn6',
        source: 'cloud',
        target: 'server6',
        status: 'offline' as DeviceStatus,
        latency: '0',
      },
      {
        id: 'conn7',
        source: 'cloud',
        target: 'server7',
        status: 'offline' as DeviceStatus,
        latency: '0',
      },
    ],
  },
  network: {
    total: 6,
    nodes: [
      {
        id: 'router1',
        name: 'Router-01',
        status: 'online' as DeviceStatus,
        type: 'router',
        x: 300,
        y: 200,
      },
      {
        id: 'server1',
        name: 'server-01',
        status: 'online' as DeviceStatus,
        type: 'server',
        x: 200,
        y: 350,
      },
      {
        id: 'server2',
        name: 'server-02',
        status: 'alarm' as DeviceStatus,
        type: 'server',
        x: 400,
        y: 350,
      },
      {
        id: 'server3',
        name: 'server-03',
        status: 'online' as DeviceStatus,
        type: 'server',
        x: 500,
        y: 350,
      },
      {
        id: 'server4',
        name: 'server-04',
        status: 'offline' as DeviceStatus,
        type: 'server',
        x: 150,
        y: 450,
      },
      {
        id: 'server5',
        name: 'server-05',
        status: 'offline' as DeviceStatus,
        type: 'server',
        x: 450,
        y: 450,
      },
    ],
    connections: [
      {
        id: 'conn1',
        source: 'router1',
        target: 'server1',
        status: 'online' as DeviceStatus,
        latency: '5',
      },
      {
        id: 'conn2',
        source: 'router1',
        target: 'server2',
        status: 'alarm' as DeviceStatus,
        latency: '15',
      },
      {
        id: 'conn3',
        source: 'router1',
        target: 'server3',
        status: 'online' as DeviceStatus,
        latency: '8',
      },
      {
        id: 'conn4',
        source: 'router1',
        target: 'server4',
        status: 'offline' as DeviceStatus,
        latency: '0',
      },
      {
        id: 'conn5',
        source: 'router1',
        target: 'server5',
        status: 'offline' as DeviceStatus,
        latency: '0',
      },
    ],
  },
  port: {
    total: 5,
    nodes: [
      {
        id: 'device1',
        name: 'Device-01',
        status: 'online' as DeviceStatus,
        type: 'port',
        x: 200,
        y: 200,
      },
      {
        id: 'device2',
        name: 'Device-02',
        status: 'online' as DeviceStatus,
        type: 'device',
        x: 400,
        y: 200,
      },
      {
        id: 'device3',
        name: 'Device-03',
        status: 'alarm' as DeviceStatus,
        type: 'device',
        x: 600,
        y: 200,
      },
      {
        id: 'device4',
        name: 'Device-04',
        status: 'offline' as DeviceStatus,
        type: 'device',
        x: 300,
        y: 350,
      },
      {
        id: 'device5',
        name: 'Device-05',
        status: 'offline' as DeviceStatus,
        type: 'device',
        x: 500,
        y: 350,
      },
    ],
    connections: [
      {
        id: 'conn1',
        source: 'device1',
        target: 'device2',
        status: 'online' as DeviceStatus,
        latency: '2',
      },
      {
        id: 'conn2',
        source: 'device1',
        target: 'device3',
        status: 'alarm' as DeviceStatus,
        latency: '10',
      },
      {
        id: 'conn3',
        source: 'device1',
        target: 'device4',
        status: 'offline' as DeviceStatus,
        latency: '0',
      },
      {
        id: 'conn4',
        source: 'device1',
        target: 'device5',
        status: 'offline' as DeviceStatus,
        latency: '0',
      },
    ],
  },
};
