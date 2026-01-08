import { MOCK_DATA } from '../data';

// 已安全运行
export const mockSafeOperation = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.DASHBOARD.SAFE_OPERATION,
});

// 设备总数
export const mockTotalDevices = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.DASHBOARD.TOTAL_DEVICES,
});

// 主机总数
export const mockTotalHosts = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.DASHBOARD.TOTAL_HOSTS,
});

// CPU核数总和
export const mockCpuCores = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.DASHBOARD.CPU_CORES,
});

// 总内存容量
export const mockMemoryTotal = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.DASHBOARD.MEMORY_TOTAL,
});

// 存储总量
export const mockStorageTotal = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.DASHBOARD.STORAGE_TOTAL,
});

// 系统统计
export const mockSystemStats = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.DASHBOARD.SYSTEM_STATS,
});

// 资产状态统计（替换在线率统计结构）
export const mockOnlineRate = () => ({
  code: 0,
  message: '操作处理成功',
  data: {
    labels: {
      Switch: '交换机',
      Server: '服务器',
      Security: '防火墙',
    },
    stats: {
      Switch: [{ online: 16 }, { offline: 0 }, { idle: 0 }, { maintenance: 0 }, { reinstall: 0 }],
      Server: [{ online: 9 }, { offline: 1 }, { idle: 0 }, { maintenance: 0 }, { reinstall: 0 }],
      Security: [{ online: 4 }, { offline: 0 }, { idle: 0 }, { maintenance: 0 }, { reinstall: 0 }],
    },
  },
});

// UPS监控
export const mockUpsMonitoring = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.DASHBOARD.UPS_MONITORING,
});
