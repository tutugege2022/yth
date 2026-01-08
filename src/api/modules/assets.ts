import request from '../interceptor';
import urls from '../urls';
import type {
  AssetWorkbenchTotal,
  AssetWorkbenchOs,
  AssetWorkbenchAlert,
  AssetWorkbenchType,
  AssetWorkbenchStatus,
  ApiResponse,
  HostListQueryParams,
  HostListResponse,
  DeleteHostParams,
  AlertQueryParams,
  AlertListResponse,
  AlertStatsData,
  TopoHostListResponse,
} from '../../types/api';

export const getAssetWorkbenchTotal = () =>
  request<AssetWorkbenchTotal>({
    url: urls.assetWorkbenchTotal,
    method: 'get',
  });

export const getAssetWorkbenchOs = () =>
  request<AssetWorkbenchOs>({
    url: urls.assetWorkbenchOs,
    method: 'get',
  });

export const getAssetWorkbenchStatus = () =>
  request<AssetWorkbenchStatus>({
    url: urls.assetWorkbenchStatus,
    method: 'get',
  });

export const getAssetWorkbenchAlert = () =>
  request<AssetWorkbenchAlert>({
    url: urls.assetWorkbenchAlert,
    method: 'get',
  });

export const getAssetWorkbenchType = () =>
  request<AssetWorkbenchType>({
    url: urls.assetWorkbenchType,
    method: 'get',
  });

// 主机列表相关API
export const getHostList = (params: HostListQueryParams) =>
  request<HostListResponse>({
    url: urls.hostList,
    method: 'get',
    params,
  });

export const deleteHost = (params: DeleteHostParams) =>
  request<ApiResponse>({
    url: urls.deleteHost,
    method: 'delete',
    params,
  });

// 资产告警相关API
export const getAlertStats = () =>
  request<AlertStatsData>({
    url: urls.alertStats,
    method: 'get',
  });

export const getAlertList = (params: AlertQueryParams) =>
  request<AlertListResponse>({
    url: urls.alertList,
    method: 'get',
    params,
  });

// 获取所有告警数据（不分页）
export const getAllAlertList = (params: Omit<AlertQueryParams, 'pageNum' | 'pageSize'>) =>
  request<AlertListResponse>({
    url: urls.alertList,
    method: 'get',
    params: {
      ...params,
      pageNum: 1,
      pageSize: 9999, // 设置一个很大的数字来获取所有数据
    },
  });

// 网络拓扑图专用：获取主机列表数据
export const getTopoHostList = (params: { pageNum: number; pageSize: number }) =>
  request<TopoHostListResponse>({
    url: urls.hostList,
    method: 'get',
    params,
  });
