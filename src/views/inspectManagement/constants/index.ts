import type {
  InspectType,
  InspectStatus,
  ExceptionStatus,
  CommunicationStatus,
  DynamicDataConfig,
} from '../types';

// 巡检类型配置
export const INSPECT_TYPES: Record<InspectType, string> = {
  network: '网络设备巡检',
  scada: 'Scada运维',
  meeting: '会议室巡检',
  'scada-realtime': 'Scada实时服务器检查',
  'scada-communication': 'Scada通讯服务器检查',
  'scada-status': 'Scada通讯状态检查',
  'scada-maintenance': 'Scada日常维护工作',
};

// 状态配置
export const STATUS_CONFIG: Record<InspectStatus, { label: string; color: string }> = {
  normal: { label: '正常', color: '#52c41a' },
  abnormal: { label: '异常', color: '#ff4d4f' },
  good: { label: '良好', color: '#1890ff' },
};

// 异常状态配置
export const EXCEPTION_STATUS_CONFIG: Record<ExceptionStatus, { label: string; color: string }> = {
  allNormal: { label: '全正常', color: '#52c41a' },
  allAbnormal: { label: '全异常', color: '#ff4d4f' },
  hasException: { label: '有异常', color: '#faad14' },
};

// 通讯状态配置
export const COMMUNICATION_STATUS_CONFIG: Record<
  CommunicationStatus,
  { label: string; color: string }
> = {
  normal: { label: '正常', color: '#52c41a' },
  interrupted: { label: '中断', color: '#ff4d4f' },
};

// 动态数据配置
export const DYNAMIC_DATA_CONFIG: Record<InspectType, DynamicDataConfig> = {
  network: {
    deviceNames: [
      'SCADA防火墙1',
      'SCADA防火墙2',
      'SCADA防火墙3',
      'SCADA防火墙4',
      'SCADA核心交换机1',
      'SCADA核心交换机2',
      'SCADA汇聚交换机1',
      'SCADA汇聚交换机2',
      'SCADA汇聚交换机3',
      'SCADA汇聚交换机4',
      'SCADA油接入交换机（主）',
      'SCADA油接入交换机（备）',
      'SCADA气接入交换机（主）',
      'SCADA气接入交换机（备）',
      'CCTV交换机',
      'VS交换机',
      '调度室油气交换机1',
      '调度室油气交换机2',
      '调度室办公网交换机',
      '调度室视频会议接入交换机',
    ],
    checkItems: ['设备指示灯状态', '端口指示灯状况', '网络通讯状况'],
  },
  meeting: {
    roomNumbers: ['仿真室', '应急室', '107', '机房'],
    deviceNames: [
      '电视机2台',
      '桌面话筒14支',
      '翻转屏14台',
      '视频终端',
      '普美大屏',
      '桌面话筒18支',
      '无线话筒',
      '视频终端',
      '机柜',
      '视频会议服务器2台',
      '音频处理器',
    ],
  },
  scada: {
    machineNames: ['ZYCCRTS11', 'ZYCCRTS12', 'ZYCCRTS21', 'ZYCCRTS22'],
    categories: ['数据库', '其他', 'OPC服务器', 'MRCI', 'HMI画面', 'OPC转IEC'],
    pipelines: ['中亚C线', '中亚AB线', '其他', '中哈油', '哈南线'],
  },
  'scada-realtime': {
    machineNames: ['ZYCCRTS11', 'ZYCCRTS12', 'ZYCCRTS21', 'ZYCCRTS22'],
  },
  'scada-communication': {
    machineNames: [
      'ZYCCRTS11',
      'ZYCCRTS12',
      'ZYCCRTS21',
      'ZYCCRTS22',
      'ZYCCINT01（气OPC接口服务器）',
      'ZYCCINT02（油OPC接口服务器）',
    ],
  },
  'scada-status': {
    machineNames: ['ABC哈国', '中缅油气', 'KCP', 'MT', '哈南线'],
  },
  'scada-maintenance': {
    categories: ['数据库', '其他', 'OPC服务器', 'MRCI', 'HMI画面', 'OPC转IEC'],
    pipelines: ['中亚C线', '中亚AB线', '其他', '中哈油', '哈南线'],
  },
};

// 表格列配置
export const getNetworkColumns = () => [
  {
    title: '序号',
    dataIndex: 'index',
    width: 80,
    fixed: 'left',
    customRender: ({ index }: { index: number }) => index + 1,
  },
  {
    title: '巡检日期及网络设备巡检表',
    dataIndex: 'title',
    width: 300,
    slots: { customRender: 'title' },
  },
  { title: '巡检日期', dataIndex: 'inspectDate', width: 120 },
  { title: '巡检时间', dataIndex: 'inspectTime', width: 120 },
  { title: '巡检人', dataIndex: 'inspector', width: 120 },
  {
    title: '操作',
    dataIndex: 'action',
    width: 120,
    fixed: 'right',
    slots: { customRender: 'action' },
  },
];

export const getMeetingColumns = () => [
  {
    title: '序号',
    dataIndex: 'index',
    width: 80,
    fixed: 'left',
    customRender: ({ index }: { index: number }) => index + 1,
  },
  {
    title: '巡检日期及会议室巡检检表',
    dataIndex: 'title',
    width: 300,
    slots: { customRender: 'title' },
  },
  { title: '巡检日期', dataIndex: 'inspectDate', width: 120 },
  { title: '巡检时间', dataIndex: 'inspectTime', width: 120 },
  { title: '巡检人', dataIndex: 'inspector', width: 120 },
  {
    title: '操作',
    dataIndex: 'action',
    width: 120,
    fixed: 'right',
    slots: { customRender: 'action' },
  },
];

// 根据巡检类型获取表格列配置
export const getScadaColumns = (type: InspectType) => {
  const typeName = INSPECT_TYPES[type];
  return [
    {
      title: '序号',
      dataIndex: 'index',
      width: 80,
      fixed: 'left',
      customRender: ({ index }: { index: number }) => index + 1,
    },
    {
      title: `巡检日期及${typeName}表`,
      dataIndex: 'title',
      width: 300,
      slots: { customRender: 'title' },
    },
    { title: '巡检日期', dataIndex: 'inspectDate', width: 120 },
    { title: '巡检时间', dataIndex: 'inspectTime', width: 120 },
    { title: '巡检人', dataIndex: 'inspector', width: 120 },
    {
      title: '操作',
      dataIndex: 'action',
      width: 120,
      fixed: 'right',
      slots: { customRender: 'action' },
    },
  ];
};

// Mock数据
export const MOCK_INSPECT_RECORDS = [
  {
    id: '1',
    title: '网络设备巡检表-20250701',
    inspectDate: '2025-07-01',
    inspectTime: '09:30:00',
    inspector: '张三峰',
    status: 'normal' as InspectStatus,
  },
  {
    id: '2',
    title: '网络设备巡检表-20250702',
    inspectDate: '2025-07-02',
    inspectTime: '10:15:00',
    inspector: '李四光',
    status: 'normal' as InspectStatus,
  },
  {
    id: '3',
    title: '会议室巡检检表-20250701',
    inspectDate: '2025-07-01',
    inspectTime: '14:20:00',
    inspector: '王五',
    status: 'abnormal' as InspectStatus,
  },
  {
    id: '4',
    title: 'Scada实时服务器检查-20250701',
    inspectDate: '2025-07-01',
    inspectTime: '08:45:00',
    inspector: '赵六',
    status: 'normal' as InspectStatus,
  },
  {
    id: '5',
    title: '网络设备巡检表-20250703',
    inspectDate: '2025-07-03',
    inspectTime: '11:30:00',
    inspector: '钱七',
    status: 'normal' as InspectStatus,
  },
  {
    id: '6',
    title: '会议室巡检检表-20250702',
    inspectDate: '2025-07-02',
    inspectTime: '15:10:00',
    inspector: '孙八',
    status: 'normal' as InspectStatus,
  },
  {
    id: '7',
    title: 'Scada通讯服务器检查-20250702',
    inspectDate: '2025-07-02',
    inspectTime: '09:20:00',
    inspector: '周九',
    status: 'abnormal' as InspectStatus,
  },
  {
    id: '8',
    title: '网络设备巡检表-20250704',
    inspectDate: '2025-07-04',
    inspectTime: '13:45:00',
    inspector: '吴十',
    status: 'normal' as InspectStatus,
  },
  {
    id: '9',
    title: 'Scada通讯状态检查-20250703',
    inspectDate: '2025-07-03',
    inspectTime: '16:30:00',
    inspector: '郑十一',
    status: 'normal' as InspectStatus,
  },
  {
    id: '10',
    title: 'Scada日常维护工作-20250704',
    inspectDate: '2025-07-04',
    inspectTime: '10:00:00',
    inspector: '王十二',
    status: 'normal' as InspectStatus,
  },
  {
    id: '11',
    title: 'Scada实时服务器检查-20250705',
    inspectDate: '2025-07-05',
    inspectTime: '08:30:00',
    inspector: '刘十三',
    status: 'normal' as InspectStatus,
  },
  {
    id: '12',
    title: 'Scada通讯服务器检查-20250705',
    inspectDate: '2025-07-05',
    inspectTime: '09:15:00',
    inspector: '陈十四',
    status: 'normal' as InspectStatus,
  },
  {
    id: '13',
    title: 'Scada通讯状态检查-20250705',
    inspectDate: '2025-07-05',
    inspectTime: '14:20:00',
    inspector: '杨十五',
    status: 'abnormal' as InspectStatus,
  },
  {
    id: '14',
    title: 'Scada日常维护工作-20250705',
    inspectDate: '2025-07-05',
    inspectTime: '16:45:00',
    inspector: '黄十六',
    status: 'normal' as InspectStatus,
  },
];
