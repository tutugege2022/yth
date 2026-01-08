import Mock from 'mockjs';
import { MOCK_UTILS } from './data';
import * as assetMocks from './modules/asset';
import * as alertMocks from './modules/alert';
import * as alarmSettingMocks from './modules/alarmSetting';
import * as dashboardMocks from './modules/dashboard';
import * as hostListMocks from './modules/hostList';
import * as aiChatMocks from './modules/aiChat';
import * as dhMonitorMocks from './modules/dhMonitor';
import * as authMocks from './modules/auth';

// Mock 配置
Mock.setup({
  timeout: '200-600',
});

// 资产相关接口
Mock.mock('/api/as-asset/count', 'get', assetMocks.mockAssetCount);
Mock.mock('/api/as-asset/os-distribution', 'get', assetMocks.mockAssetOsDistribution);
Mock.mock('/api/as-asset/status-devices', 'get', assetMocks.mockAssetStatusDevices);
Mock.mock('/api/as-asset-alarm/total-count', 'get', assetMocks.mockAssetAlarmTotalCount);
Mock.mock('/api/as-asset/asset-type-distribution', 'get', assetMocks.mockAssetType);

// 主机列表接口
Mock.mock(/\/prometheus\/listAll/, 'get', (options) => {
  const params = MOCK_UTILS.parseUrlParams(options.url);
  return hostListMocks.mockHostList(params);
});

Mock.mock(/\/api\/host\/delete/, 'delete', hostListMocks.mockDeleteHost);

// 告警相关接口
Mock.mock('/api/as-asset-alarm/today-count', 'get', alertMocks.mockAlertStats);
Mock.mock(/\/api\/as-asset-alarm\/page/, 'get', (options) => {
  const params = MOCK_UTILS.parseUrlParams(options.url);
  return alertMocks.mockAlertList(params);
});

// 告警设置相关接口
Mock.mock(/\/api\/as-alarm-conf\/page/, 'get', (options) => {
  const params = MOCK_UTILS.parseUrlParams(options.url);
  return alarmSettingMocks.mockAlarmSettingList(params);
});

Mock.mock(/\/api\/as-alarm-conf/, 'put', (options) => {
  try {
    const data = JSON.parse(options.body);
    return alarmSettingMocks.mockAlarmSettingUpdate(data);
  } catch (error) {
    return {
      code: 1,
      message: '操作失败',
      data: false,
    };
  }
});

// 驾驶舱相关接口
Mock.mock('/api/as-asset/get-system-run-days', 'get', dashboardMocks.mockSafeOperation);
Mock.mock('/api/as-asset/count', 'get', dashboardMocks.mockTotalDevices);
Mock.mock('/api/as-asset/get-asset-count', 'get', dashboardMocks.mockTotalHosts);
Mock.mock('/api/as-asset-alarm/today-count', 'get', alertMocks.mockAlertStats);
Mock.mock('/prometheus/cpu/core-count', 'get', dashboardMocks.mockCpuCores);
Mock.mock('/prometheus/memory/total', 'get', dashboardMocks.mockMemoryTotal);
Mock.mock('/prometheus/disk/total', 'get', dashboardMocks.mockStorageTotal);
Mock.mock('/api/dashboard/systemStats', 'get', dashboardMocks.mockSystemStats);
// 资产状态统计（由在线率统计改造后的模拟接口）
Mock.mock('/api/as-asset/get-device-online-rate', 'get', dashboardMocks.mockOnlineRate);
Mock.mock('/api/dashboard/upsMonitoring', 'get', dashboardMocks.mockUpsMonitoring);
Mock.mock(/\/api\/as-asset-alarm\/page/, 'get', (options) => {
  const params = MOCK_UTILS.parseUrlParams(options.url);
  return alertMocks.mockAlertList(params);
});

// AI智能告警处理接口
Mock.mock(/\/sse\/ai\/chat/, 'get', (options) => {
  const params = MOCK_UTILS.parseUrlParams(options.url);
  return aiChatMocks.mockAiChat(params);
});

// 动环监控相关接口
Mock.mock('/mock/dh-monitor/alerts', 'get', dhMonitorMocks.mockDhMonitorAlerts);
Mock.mock('/mock/dh-monitor/device-stats', 'get', dhMonitorMocks.mockDhMonitorDeviceStats);
Mock.mock(/\/mock\/dh-monitor\/ups-info/, 'get', (options) => {
  const params = MOCK_UTILS.parseUrlParams(options.url);
  return dhMonitorMocks.mockDhMonitorUpsInfo(params.upsId);
});
Mock.mock(/\/mock\/dh-monitor\/video-stream/, 'get', (options) => {
  const params = MOCK_UTILS.parseUrlParams(options.url);
  return dhMonitorMocks.mockDhMonitorVideoStream(params.cameraId);
});

// 登录相关接口
Mock.mock('/mock/auth/login', 'post', authMocks.mockLogin);
Mock.mock('/mock/auth/captcha', 'get', authMocks.mockGetCaptcha);
Mock.mock('/mock/auth/logout', 'post', authMocks.mockLogout);
Mock.mock('/mock/auth/user-info', 'get', authMocks.mockGetUserInfo);
