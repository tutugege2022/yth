// Dashboard page constant configuration

// Chart configuration
export const CHART_CONFIG = {
  // Online rate chart configuration
  ONLINE_RATE: {
    HEIGHT: 200,
    RADIUS: ['50%', '75%'],
    COLORS: {
      DEVICE_ONLINE: '#1890ff',
      HOST_ONLINE: '#52c41a',
      HOST_OFFLINE: '#faad14',
      DEVICES_TO_CHECK: '#ff4d4f',
    },
  },
  // UPS monitoring configuration
  UPS: {
    COLORS: {
      LOAD_POWER: '#ff4d4f',
      INPUT_VOLTAGE: '#faad14',
      OUTPUT_VOLTAGE: '#52c41a',
    },
  },
};

// Statistical card configuration
export const STAT_CARDS_CONFIG = {
  SAFE_OPERATION_DAYS: {
    COLOR: '#52c41a',
    ICON: 'SafetyCertificateOutlined',
  },
  TOTAL_DEVICES: {
    COLOR: '#1890ff',
    ICON: 'DesktopOutlined',
  },
  TOTAL_ALERTS: {
    COLOR: '#ff4d4f',
    ICON: 'ExclamationCircleOutlined',
  },
  TOTAL_CPU_CORES: {
    COLOR: '#722ed1',
    ICON: 'CiOutlined',
  },
  TOTAL_MEMORY_CAPACITY: {
    COLOR: '#13c2c2',
    ICON: 'HddOutlined',
  },
  TOTAL_STORAGE: {
    COLOR: '#faad14',
    ICON: 'HddOutlined',
  },
  TOTAL_HOSTS: {
    COLOR: '#722ed1',
    ICON: 'MonitorOutlined',
  },
};

// Environment monitoring configuration
export const ENVIRONMENT_CONFIG = {
  TEMPERATURE: {
    COLOR: '#1890ff',
    ICON: 'ChromeOutlined',
  },
  HUMIDITY: {
    COLOR: '#52c41a',
    ICON: 'CloudOutlined',
  },
};

// Alert type color configuration
export const ALERT_TYPE_COLORS = {
  general: 'blue',
  important: 'orange',
  critical: 'red',
} as const;

// Page layout configuration
export const LAYOUT_CONFIG = {
  STATS_SECTION: {
    GUTTER: [16, 16],
    COL_SPAN: 6,
  },
  CHARTS_SECTION: {
    LEFT_COL_SPAN: 6,
    RIGHT_COL_SPAN: 18,
    GUTTER: [16, 16],
  },
};

// 定时更新配置
export const REFRESH_INTERVAL = 60000; // 60 seconds (保留原有配置)
export const STATS_REFRESH_INTERVAL = 10000; // 5 seconds - 统计信息卡片定时更新间隔
export const ONLINE_RATE_REFRESH_INTERVAL = 10000; // 5 seconds - 在线率统计定时更新间隔
export const ALERT_REFRESH_INTERVAL = 10000; // 5 seconds - 告警信息定时更新间隔
