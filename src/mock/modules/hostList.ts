import { MOCK_UTILS } from '../data';

// 生成模拟的主机数据
const generateMockHosts = () => {
  const hosts: any[] = [];
  const systemTypes = ['Windows', 'Linux', 'Mac', 'Other'];
  const deviceNames = [
    '主服务器',
    '备份服务器',
    '应用服务器',
    '数据库服务器',
    '文件服务器',
    '开发服务器',
    '测试服务器',
    '监控服务器',
    '日志服务器',
    '缓存服务器',
  ];
  const remarks = [
    '主要数据库',
    'Web服务器中心',
    '应用服务集群',
    '数据存储中心',
    '文件存储服务',
    '开发团队专用',
    '测试环境',
    '系统监控',
    '日志收集',
    '缓存服务',
  ];

  for (let i = 1; i <= 120; i++) {
    const systemType = MOCK_UTILS.randomChoice(systemTypes);
    const deviceName = MOCK_UTILS.randomChoice(deviceNames);
    const remark = MOCK_UTILS.randomChoice(remarks);

    hosts.push({
      ip: `192.168.1.${i}`,
      assetName: `${deviceName}${i}`,
      remark: remark,
      instance: `192.168.1.${i}:39100`,
      osType: systemType,
      osfamilyName: systemType,
      memoryUsage: MOCK_UTILS.randomNumber(20, 80),
      memoryTotal: 512,
      uptimeDays: 1000 + i,
      load5: MOCK_UTILS.randomNumber(20, 70),
      cpuUsage: MOCK_UTILS.randomNumber(30, 70),
      cpuCores: 96,
      cpuTemperature: MOCK_UTILS.randomNumber(30, 60),
      motherboardVoltage: MOCK_UTILS.randomFloat(10, 15),
      diskUsage: MOCK_UTILS.randomNumber(20, 80),
      diskReadSpeed: MOCK_UTILS.randomFloat(10, 60),
      diskWriteSpeed: MOCK_UTILS.randomFloat(10, 60),
      diskIoWait: MOCK_UTILS.randomFloat(0, 100),
      networkInSpeed: MOCK_UTILS.randomFloat(0, 10, 1),
      networkOutSpeed: MOCK_UTILS.randomFloat(0, 10, 1),
      tcpConnections: MOCK_UTILS.randomNumber(10, 410),
      tcpTimeWait: MOCK_UTILS.randomNumber(5, 55),
      healthScore: 80,
      systemPowerConsumption: MOCK_UTILS.randomNumber(300, 500),
      version: '9',
    });
  }

  return hosts;
};

const mockHosts = generateMockHosts();

// 主机列表
export const mockHostList = (params: any) => {
  const { pageNum = 1, pageSize = 10, operatingSystem = '', assetName = '' } = params;

  let filteredHosts = [...mockHosts];

  // 按操作系统过滤
  if (operatingSystem) {
    filteredHosts = filteredHosts.filter((host) => host.osfamilyName === operatingSystem);
  }

  // 按设备名称过滤
  if (assetName) {
    filteredHosts = filteredHosts.filter((host) =>
      host.assetName.toLowerCase().includes(assetName.toLowerCase()),
    );
  }

  const total = filteredHosts.length;
  const startIndex = (pageNum - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const records = filteredHosts.slice(startIndex, endIndex);

  return {
    code: 0,
    message: '操作处理成功',
    data: {
      records,
      total,
      size: pageSize,
      current: pageNum,
      pages: Math.ceil(total / pageSize),
    },
  };
};

// 删除主机
export const mockDeleteHost = () => ({
  code: 200,
  message: 'success',
  data: null,
});
