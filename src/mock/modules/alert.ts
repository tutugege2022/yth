import { MOCK_DATA, MOCK_UTILS } from '../data';

// 告警统计信息
export const mockAlertStats = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.ALERT.STATS,
});

// 告警列表
export const mockAlertList = (params: any) => {
  const {
    page = 1,
    pageSize = 10,
    alarmLevel = '',
    rule = '',
    metricType = '',
    startTime = '',
    endTime = '',
  } = params;

  // 过滤数据
  let filteredData = [...MOCK_DATA.ALERT.LIST];

  if (alarmLevel) {
    filteredData = filteredData.filter((item) => item.alarmLevel === alarmLevel);
  }

  if (rule) {
    filteredData = filteredData.filter((item) => item.rule === rule);
  }

  if (metricType) {
    filteredData = filteredData.filter((item) => item.metricType === metricType);
  }

  // 时间过滤
  if (startTime && endTime) {
    filteredData = filteredData.filter((item) => {
      const alertTime = new Date(item.alarmTime).getTime();
      const start = new Date(startTime).getTime();
      const end = new Date(endTime).getTime();
      return alertTime >= start && alertTime <= end;
    });
  }

  const pagination = MOCK_UTILS.generatePagination(filteredData, page, pageSize);

  return {
    code: 0,
    message: '操作处理成功',
    data: pagination,
  };
};
