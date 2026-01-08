// 巡检类型
export type InspectType = 'network' | 'scada' | 'meeting' | 'scada-realtime' | 'scada-communication' | 'scada-status' | 'scada-maintenance';

// 巡检状态
export type InspectStatus = 'normal' | 'abnormal' | 'good';

// 通讯状态
export type CommunicationStatus = 'normal' | 'interrupted';

// 异常状态
export type ExceptionStatus = 'allNormal' | 'allAbnormal' | 'hasException';

// 图例项
export interface LegendItem {
  label: string;
  color: string;
  icon: string;
}

// 巡检记录
export interface InspectRecord {
  id: string;
  title: string;
  inspectDate: string;
  inspectTime: string;
  inspector: string;
  status: InspectStatus;
  remarks?: string;
}

// 搜索表单
export interface SearchForm {
  dateRange: [string, string] | null;
  keyword: string;
}

// 分页参数
export interface PaginationParams {
  current: number;
  pageSize: number;
  total: number;
}

// 巡检详情项
export interface InspectItem {
  id: string;
  deviceName?: string;
  roomNumber?: string;
  machineName?: string;
  checkItem?: string;
  checkContent?: string;
  conclusion?: InspectStatus;
  remarks?: string;
  // 行合并相关字段
  deviceIndex?: number;
  // Scada特有字段
  powerSupply?: InspectStatus;
  systemLoad?: string;
  diskSpace?: string;
  processStatus?: 'good' | 'normal';
  serviceStatus?: 'primary' | 'backup';
  logStatus?: InspectStatus;
  timeSyncStatus?: InspectStatus;
  hasException?: ExceptionStatus;
  // 通讯状态特有字段
  communicationStatus?: CommunicationStatus;
  serviceProcess?: CommunicationStatus;
  dataRefreshStatus?: CommunicationStatus;
  interruptTime?: string | null;
  recoveryTime?: string | null;
  interruptDuration?: string;
  // 日常维护特有字段
  category?: string;
  pipeline?: string;
  workDescription?: string;
  modifyReason?: string;

}

// 巡检表单数据
export interface InspectFormData {
  inspectDate: string;
  inspector: string;
  items: InspectItem[];
  summary?: string; // 会议室巡检总结
  remark?: string;
  [key: string]: any;
}

// API响应
export interface InspectResponse {
  records: InspectRecord[];
  total: number;
  current: number;
  pageSize: number;
}

// 动态数据配置
export interface DynamicDataConfig {
  deviceNames?: string[];
  roomNumbers?: string[];
  machineNames?: string[];
  checkItems?: string[];
  categories?: string[];
  pipelines?: string[];
}

// 新增：元数据字段接口
export interface MetaDataField {
  fieldId: string;
  fieldCode: string;
  fieldName: string;
  dictCode: string | null;
  tableId: string;
  remarks: string;
  editable: boolean;
  sysDictList: SysDictItem[] | null;
  renderType: string | null;
}

// 新增：系统字典项接口
export interface SysDictItem {
  dictId: string;
  dictCode: string;
  dictName: string;
  dictValue: string;
  dictValueName: string;
}

// 新增：元数据响应接口
export interface MetaDataResponse {
  code: number;
  message: string;
  data: MetaDataField[];
}

// 新增：会议室巡检模板数据接口
export interface MeetingRoomInspectTemplate {
  mrDictId: string;
  roomNo: string;
  deviceName: string;
  checkContent: string;
  remark: string | null;
}

// 新增：会议室巡检模板响应接口
export interface MeetingRoomInspectResponse {
  code: number;
  message: string;
  data: MeetingRoomInspectTemplate[];
}

// 新增：动态表单字段接口
export interface DynamicFormField {
  fieldName: string;
  fieldCode: string;
  remarks: string;
  editable: boolean;
  renderType: string | null;
  sysDictList: SysDictItem[] | null;
  value?: any;
}

// 新增：动态表单行数据接口
export interface DynamicFormRow {
  id: string;
  fields: DynamicFormField[];
  children?: DynamicFormRow[]; // 用于子循环体
}

// 新增：提交数据接口
export interface SubmitData {
  roomNo?: string;
  deviceName?: string;
  checkContent?: string;
  remark?: string;
  checkResult?: string;
  [key: string]: any; // 其他动态字段
}

// 新增：巡检报告相关类型定义
export interface InspectReport {
  reportId: string;
  reportTitle: string;
  reportDate: string;
  inspector: string;
  summary: string;
  remark: string;
  reportType: string;
  detail: any[];
  tableId: string;
}

export interface InspectReportListResponse {
  records: InspectReport[];
  total: number;
  size: number;
  current: number;
  orders: Array<{
    column: string;
    asc: boolean;
  }>;
  optimizeCountSql: any;
  searchCount: any;
  optimizeJoinOfCountSql: boolean;
  maxLimit: number;
  countId: string;
  pages: number;
}

export interface InspectReportDetailResponse {
  reportId: string;
  reportTitle: string;
  reportDate: string;
  inspector: string;
  summary: string;
  remark: string;
  reportType: string;
  detail: any[];
  tableId: string;
}

export interface SaveOrUpdateResponse {
  code: number;
  message: string;
  data: boolean;
  timestamp: number;
}

export interface DeleteReportResponse {
  code: number;
  message: string;
  data: boolean;
  timestamp: number;
}

// 新增：保存或更新巡检报告请求参数
export interface SaveOrUpdateRequest {
  tableId: string;
  reportTitle?: string;
  reportDate?: string;
  inspector?: string;
  summary?: string;
  remark?: string;
  reportType?: string;
  detail?: any[];
  [key: string]: any;
}
