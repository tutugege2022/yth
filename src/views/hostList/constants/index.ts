// 系统类型选项生成函数
export const getSystemTypeOptions = (t: any) => [
  { label: t('hostList.search.all'), value: '' },
  { label: 'Windows', value: 'Windows' },
  { label: 'Linux', value: 'Linux' },
  { label: 'Mac', value: 'Mac' },
  { label: t('hostList.search.others'), value: 'Other' },
];

// 定时刷新配置
export const REFRESH_CONFIG = {
  // 表格数据刷新间隔（毫秒）
  TABLE_REFRESH_INTERVAL: 5000,
  // 是否启用自动刷新
  ENABLE_AUTO_REFRESH: true,
};

// 表格列配置（更新为新的列顺序和名称）
export const TABLE_COLUMNS = [
  {
    title: '#',
    dataIndex: 'index',
    width: 60,
    fixed: 'left',
  },
  {
    title: '设备名称/IP地址',
    dataIndex: 'deviceName',
    width: 220,
    fixed: 'left',
  },
  {
    title: '操作系统',
    dataIndex: 'systemType',
    width: 140,
  },
  {
    title: '内存',
    dataIndex: 'memory',
    width: 120,
  },
  {
    title: 'CPU',
    dataIndex: 'cpu',
    width: 120,
  },
  {
    title: '温度',
    dataIndex: 'temperature',
    width: 100,
  },
  {
    title: '功耗',
    dataIndex: 'power',
    width: 120,
  },
  {
    title: 'CPU负载率',
    dataIndex: 'cpuUsage',
    width: 120,
  },
  {
    title: '内存利用率',
    dataIndex: 'memoryUtilization',
    width: 140,
  },
  {
    title: '磁盘使用率',
    dataIndex: 'diskUsage',
    width: 120,
  },
  {
    title: '网络下载速率',
    dataIndex: 'networkInSpeed',
    width: 160,
  },
  {
    title: '网络上传速率',
    dataIndex: 'networkOutSpeed',
    width: 160,
  },
];
