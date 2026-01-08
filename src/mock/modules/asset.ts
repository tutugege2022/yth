import { MOCK_DATA } from '../data';

// 资产总数
export const mockAssetCount = () => ({
  code: 200,
  message: 'success',
  data: {
    total: MOCK_DATA.ASSET.TOTAL_COUNT,
    monthlyGrowth: MOCK_DATA.ASSET.MONTHLY_GROWTH,
  },
});

// 操作系统分布
export const mockAssetOsDistribution = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.ASSET.OS_DISTRIBUTION,
});

// 资产状态分布
export const mockAssetStatusDevices = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.ASSET.STATUS_DEVICES,
});

// 告警资产数
export const mockAssetAlarmTotalCount = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.ASSET.TOTAL_COUNT,
});

// 资产类型分布
export const mockAssetType = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.ASSET.TYPES,
});
