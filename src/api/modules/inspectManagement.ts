import request from '../interceptor';
import urls from '../urls';
import type {
  MetaDataResponse,
  MeetingRoomInspectResponse,
  InspectType,
  InspectReportListResponse,
  InspectReportDetailResponse,
  SaveOrUpdateResponse,
  DeleteReportResponse,
  SaveOrUpdateRequest,
} from '../../views/inspectManagement/types';

// 获取巡检详情表元数据
export const getMetaData = (tableId: string) =>
  request<MetaDataResponse>({
    url: urls.getMetaData,
    method: 'get',
    params: new URLSearchParams({ tableId }),
  });

// 获取会议室巡检模板数据
export const getMeetingRoomInspectTemplate = () =>
  request<MeetingRoomInspectResponse>({
    url: urls.getImMrInspecDetailTemplateData,
    method: 'get',
  });

// 根据巡检类型获取对应的tableId
export const getTableIdByType = (type: InspectType): string => {
  const tableIdMap: Record<InspectType, string> = {
    network: 'f3acdc79-d4b3-437b-9500-aceee46af8db',
    'scada-realtime': 'accefcd6-a9f4-4405-907c-054eb223c31c',
    'scada-communication': 'aca5812d-6872-4c6d-8e34-e88d3bec87b4',
    'scada-status': 'ab6b7e8f-da56-49d2-bfb5-cfae00727fc1',
    'scada-maintenance': '0d7a5d14-69d3-44d3-b266-7ccf016cecf2',
    scada: 'accefcd6-a9f4-4405-907c-054eb223c31c', // 默认使用实时服务器检查
    meeting: 'c18bf0ac-3e88-4381-8f1f-b4df969dca1f', // 会议室巡检
  };

  return tableIdMap[type] || '';
};

// 保存或更新巡检报告
export const saveOrUpdateInspectReport = (data: SaveOrUpdateRequest) =>
  request<SaveOrUpdateResponse>({
    url: urls.saveOrUpdate,
    method: 'post',
    data,
  });

// 获取巡检报告列表
export const getInspectReportList = (params: {
  tableId: string;
  remark?: string;
  startTime?: string;
  endTime?: string;
  pageNum?: number;
  pageSize?: number;
}) =>
  request<InspectReportListResponse>({
    url: urls.getReportList,
    method: 'get',
    params,
  });

// 获取巡检报告详情
export const getInspectReportDetail = (params: { tableId: string; reportId: string }) =>
  request<InspectReportDetailResponse>({
    url: urls.getReportDetail,
    method: 'get',
    params,
  });

// 获取巡检详情（简化版本，用于详情查看）
export const getInspectDetail = (tableId: string, reportId: string) =>
  request<any>({
    url: urls.getReportDetail,
    method: 'get',
    params: { tableId, reportId },
  });

// 删除巡检报告
export const deleteInspectReport = (params: { tableId: string; reportId: string | string[] }) =>
  request<DeleteReportResponse>({
    url: urls.deleteReport,
    method: 'delete',
    params,
  });

export const downloadReport = (params: { tableId: string; reportId: string }) =>
  request<any>({
    url: urls.downloadReport,
    method: 'get',
    params,
    responseType: 'blob', // 指定响应类型为blob
  });
