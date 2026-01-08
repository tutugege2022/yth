// import request from '../interceptor';
// import type {
//   DhMonitorAlert,
//   DhMonitorDeviceStats,
//   DhMonitorUpsInfo,
//   DhMonitorVideoStream,
// } from '@/types/api';
// import urls from '../urls';
import { MOCK_DATA } from '@/mock/data';

// 动环实时告警信息接口
export const getDhMonitorAlerts = () => {
  return {
    data: MOCK_DATA.DH_MONITOR.ALERTS,
  };
  // return request<DhMonitorAlert[]>({
  //   url: urls.dhMonitorAlerts,
  //   method: 'get',
  // });
};

// 设备状态统计接口
export const getDhMonitorDeviceStats = () => {
  return {
    data: MOCK_DATA.DH_MONITOR.DEVICE_STATS,
  };
  // return request<DhMonitorDeviceStats>({
  //   url: urls.dhMonitorDeviceStats,
  //   method: 'get',
  // });
};

// UPS监控信息接口
export const getDhMonitorUpsInfo = (upsId: keyof typeof MOCK_DATA.DH_MONITOR.UPS_INFO) => {
  return {
    data: MOCK_DATA.DH_MONITOR.UPS_INFO[upsId],
  };
  // return request<DhMonitorUpsInfo>({
  //   url: urls.dhMonitorUpsInfo,
  //   method: 'get',
  //   params: { upsId },
  // });
};

// 视频监控流接口
export const getDhMonitorVideoStream = (
  cameraId: keyof typeof MOCK_DATA.DH_MONITOR.VIDEO_STREAMS,
) => {
  return {
    data: MOCK_DATA.DH_MONITOR.VIDEO_STREAMS[cameraId],
  };
  // return request<DhMonitorVideoStream>({
  //   url: urls.dhMonitorVideoStream,
  //   method: 'get',
  //   params: { cameraId },
  // });
};
