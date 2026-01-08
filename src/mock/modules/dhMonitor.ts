import { MOCK_DATA } from '../data';

// 动环实时告警信息
export const mockDhMonitorAlerts = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.DH_MONITOR.ALERTS,
});

// 设备状态统计
export const mockDhMonitorDeviceStats = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.DH_MONITOR.DEVICE_STATS,
});

// UPS监控信息
export const mockDhMonitorUpsInfo = (upsId: string) => ({
  code: 0,
  message: '操作处理成功',
  data: (MOCK_DATA.DH_MONITOR.UPS_INFO as any)[upsId] || MOCK_DATA.DH_MONITOR.UPS_INFO.ups1,
});

// 视频监控流
export const mockDhMonitorVideoStream = (cameraId: string) => ({
  code: 0,
  message: '操作处理成功',
  data:
    (MOCK_DATA.DH_MONITOR.VIDEO_STREAMS as any)[cameraId] ||
    MOCK_DATA.DH_MONITOR.VIDEO_STREAMS.camera1,
});
