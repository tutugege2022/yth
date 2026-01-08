import type { InspectType, DynamicFormField } from '../types';

// 表格列宽度配置
export const TABLE_COLUMN_WIDTHS = {
  // 网络设备巡检
  NETWORK: {
    DEVICE_NAME: 200,
    CHECK_ITEM: 200,
    INSPEC_STATUS: 200,
    REMARK: 200,
  },
  // Scada巡检
  SCADA: {
    FIRST_LOOP_FIELD: 150,
    DEFAULT: 180,
    WIDE: 270, // 用于时间字段、备注字段等
  },
  // 会议室巡检
  MEETING: {
    ROOM_NO: 120,
    DEVICE_NAME: 150,
    CHECK_CONTENT: 200,
    CHECK_RESULT: 150,
    REMARK: 150,
  },
} as const;

// 表格高度配置
export const TABLE_HEIGHTS = {
  NETWORK: 448,
  SCADA_DEFAULT: 448,
  SCADA_MAINTENANCE: 400,
  MEETING: 400,
  DETAIL_MODAL: 300,
} as const;

// 字段代码映射
export const FIELD_CODE_MAP = {
  // 第一循环体字段代码
  FIRST_LOOP_FIELDS: {
    'scada-maintenance': 'category',
    'scada-realtime': 'server_name',
    'scada-communication': 'server_name',
    'scada-status': 'server_name',
    scada: 'server_name',
  } as Record<string, string>,

  // 网络设备巡检字段
  NETWORK: {
    DEVICE_NAME: 'device_name',
    INSPEC_ITEM: 'inspec_item',
    INSPEC_STATUS: 'inspecStatus',
    REMARK: 'remark',
  },

  // 会议室巡检字段
  MEETING: {
    ROOM_NO: 'roomNo',
    DEVICE_NAME: 'deviceName',
    CHECK_CONTENT: 'checkContent',
    CHECK_RESULT: 'checkResult',
    REMARK: 'remark',
  },
} as const;

// 需要宽列宽度的字段代码
export const WIDE_COLUMN_FIELDS = [
  'interrupt_time',
  'recovery_time',
  'abnormal_status',
  'service_role',
  'remark',
] as const;

// 字段显示名称映射
export const FIELD_DISPLAY_NAMES = {
  deviceName: '设备名称',
  checkItem: '检查项',
  conclusion: '检查结果',
  remarks: '备注',
  roomNumber: '房间号',
  checkContent: '检查内容',
  checkResult: '检查结果',
  machineName: '机器名称',
  powerSupply: '电源状态',
  processStatus: '进程状态',
  serviceStatus: '服务状态',
  logStatus: '日志状态',
  timeSyncStatus: '时间同步状态',
  hasException: '异常状态',
  communicationStatus: '通讯状态',
  serviceProcess: '服务进程',
  dataRefreshStatus: '数据刷新状态',
  interruptTime: '中断时间',
  recoveryTime: '恢复时间',
  interruptDuration: '中断时长',
  category: '分类',
  pipeline: '管线',
  workDescription: '工作描述',
  modifyReason: '修改原因',
} as const;

// 巡检类型中文名称映射
export const INSPECT_TYPE_NAMES: Record<InspectType, string> = {
  network: '网络设备巡检表',
  'scada-realtime': 'Scada实时服务器检查表',
  'scada-communication': 'Scada通讯服务器检查表',
  'scada-status': 'Scada通讯状态检查表',
  'scada-maintenance': 'Scada日常维护工作表',
  scada: 'Scada巡检表',
  meeting: '会议室巡检表',
};

// 会议室巡检模板字段配置
export const MEETING_TEMPLATE_FIELDS = [
  {
    fieldName: 'roomNo',
    fieldCode: 'roomNo',
    remarks: '房间号',
    editable: false,
    renderType: null,
    sysDictList: null,
  },
  {
    fieldName: 'deviceName',
    fieldCode: 'deviceName',
    remarks: '设备名称',
    editable: false,
    renderType: null,
    sysDictList: null,
  },
  {
    fieldName: 'checkContent',
    fieldCode: 'checkContent',
    remarks: '检查内容',
    editable: false,
    renderType: null,
    sysDictList: null,
  },
  {
    fieldName: 'remark',
    fieldCode: 'remark',
    remarks: '备注',
    editable: true,
    renderType: 'input',
    sysDictList: null,
  },
  {
    fieldName: 'checkResult',
    fieldCode: 'checkResult',
    remarks: '检查结果',
    editable: true,
    renderType: 'radio',
    sysDictList: [
      {
        dictId: 'normal',
        dictCode: 'CHECK_RESULT',
        dictName: '检查结果',
        dictValue: '0',
        dictValueName: '正常',
      },
      {
        dictId: 'abnormal',
        dictCode: 'CHECK_RESULT',
        dictName: '检查结果',
        dictValue: '1',
        dictValueName: '异常',
      },
    ],
  },
] as const;

// 检查结果字典配置
export const CHECK_RESULT_DICT = [
  {
    dictId: 'normal',
    dictCode: 'CHECK_RESULT',
    dictName: '检查结果',
    dictValue: '0',
    dictValueName: '正常',
  },
  {
    dictId: 'abnormal',
    dictCode: 'CHECK_RESULT',
    dictName: '检查结果',
    dictValue: '1',
    dictValueName: '异常',
  },
] as const;

// 获取第一循环体字段代码
export const getFirstLoopFieldCode = (type: InspectType): string => {
  return FIELD_CODE_MAP.FIRST_LOOP_FIELDS[type] || 'server_name';
};

// 获取Scada列宽度
export const getScadaColWidth = (field: DynamicFormField): number => {
  const code = String(field.fieldCode || '')
    .trim()
    .toLowerCase();
  return WIDE_COLUMN_FIELDS.includes(code as any)
    ? TABLE_COLUMN_WIDTHS.SCADA.WIDE
    : TABLE_COLUMN_WIDTHS.SCADA.DEFAULT;
};

// 获取字段显示名称
export const getFieldDisplayName = (key: string): string => {
  return FIELD_DISPLAY_NAMES[key as keyof typeof FIELD_DISPLAY_NAMES] || key;
};

// 获取巡检类型中文名称
export const getInspectTypeName = (type: InspectType): string => {
  return INSPECT_TYPE_NAMES[type] || type;
};
