import { MOCK_DATA } from '../data';

// 告警设置列表
export const mockAlarmSettingList = (params: any) => {
  const { page = 1, pageSize = 10, ipAddress = '' } = params;

  // 过滤数据
  let filteredData = [...MOCK_DATA.ALARM_SETTING.LIST];

  if (ipAddress) {
    filteredData = filteredData.filter((item) => item.ipAddress.includes(ipAddress));
  }

  const total = filteredData.length;
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const records = filteredData.slice(startIndex, endIndex);

  return {
    code: 0,
    message: '操作处理成功',
    data: {
      records,
      total,
      size: Number(pageSize),
      current: Number(page),
      pages: Math.ceil(total / pageSize),
    },
  };
};

// 告警设置更新
export const mockAlarmSettingUpdate = (data: any) => {
  try {
    console.log('更新告警配置:', data);
    return {
      code: 0,
      message: '操作处理成功',
      data: true,
    };
  } catch (error) {
    return {
      code: 1,
      message: '操作失败',
      data: false,
    };
  }
};
