// 统一的模拟数据定义
export const MOCK_DATA = {
  // 资产相关数据
  ASSET: {
    TOTAL_COUNT: 1248,
    MONTHLY_GROWTH: 5.2,
    OS_DISTRIBUTION: {
      Others: { quantity: 3, proportion: '100' },
      Linux: { quantity: 0, proportion: '0' },
      Windows: { quantity: 0, proportion: '0' },
      Mac: { quantity: 0, proportion: '0' },
    },
    STATUS_DEVICES: {
      total: 1248,
      online: 1156, // 在线
      maintenance: 5, // 维修中
      idle: 0, // 闲置
      reinstall: 0, // 重装
      alarm: 37, // 告警
      offline: 50, // 离线
    },
    TYPES: {
      total: 30,
      Switch: 16,
      Server: 10,
      Security: 4,
    },
  },

  // 告警相关数据
  ALERT: {
    TOTAL_COUNT: {
      total: 37,
      general: 15,
      important: 12,
      serious: 10,
    },
    STATS: {
      general: { percentChange: 0, count: 20, yesterdayCount: 20 },
      important: { percentChange: 0, count: 12, yesterdayCount: 12 },
      serious: { percentChange: 0, count: 6, yesterdayCount: 6 },
      total: { percentChange: -100, count: 38, yesterdayCount: 4 },
    },
    // AI对话模拟数据
    AI_RESPONSES: {
      主机功耗超过350W: [
        '根据告警信息"主机功耗超过350W"，我建议采取以下处理措施：',
        '1. 立即检查主机负载情况，查看是否有异常进程占用大量CPU资源',
        '2. 检查电源供应是否稳定，确认电源适配器是否正常工作',
        '3. 查看系统温度，确保散热系统正常运行',
        '4. 检查是否有恶意软件或挖矿程序在后台运行',
        '5. 考虑临时关闭不必要的服务或应用程序',
        '6. 如果问题持续存在，建议联系硬件厂商进行检修',
        '',
        '您需要我帮您进一步分析具体的处理步骤吗？',
      ],
      '内存使用率超过60%': [
        '针对"内存使用率超过60%"的告警，建议按以下步骤处理：',
        '1. 使用任务管理器或top命令查看内存占用最高的进程',
        '2. 检查是否有内存泄漏的应用程序',
        '3. 考虑增加虚拟内存或物理内存',
        '4. 优化应用程序的内存使用',
        '5. 重启占用内存过多的服务',
        '6. 检查系统缓存设置',
        '',
        '您希望我帮您分析具体的内存使用情况吗？',
      ],
      CPU使用率过高: [
        '关于"CPU使用率过高"的告警，建议采取以下措施：',
        '1. 检查CPU密集型进程，识别占用CPU资源最多的程序',
        '2. 查看系统负载，确认是否处于正常范围',
        '3. 检查是否有死循环或异常进程',
        '4. 考虑调整进程优先级或限制CPU使用',
        '5. 检查系统更新和补丁是否影响性能',
        '6. 监控CPU温度，确保散热正常',
        '',
        '需要我帮您进一步诊断CPU使用情况吗？',
      ],
      磁盘空间不足: [
        '针对"磁盘空间不足"的告警，建议按以下步骤处理：',
        '1. 清理临时文件和日志文件',
        '2. 删除不需要的大文件或旧文件',
        '3. 压缩或归档历史数据',
        '4. 检查磁盘碎片情况',
        '5. 考虑扩容磁盘空间',
        '6. 优化应用程序的存储使用',
        '',
        '您需要我帮您分析磁盘使用情况吗？',
      ],
      网络连接异常: [
        '关于"网络连接异常"的告警，建议采取以下措施：',
        '1. 检查网络接口状态和配置',
        '2. 测试网络连通性，ping关键节点',
        '3. 检查防火墙设置和网络策略',
        '4. 查看网络日志，识别异常连接',
        '5. 重启网络服务或网络设备',
        '6. 联系网络管理员协助排查',
        '',
        '需要我帮您进一步诊断网络问题吗？',
      ],
    },
    LIST: [
      {
        alarmId: 'e33e2e904af9465d9948a70e115d0528',
        assetId: '1953288357047169026',
        ruleId: '7f685607-6a72-42bf-a042-a4509ae69392',
        alarmTime: '2025-08-12T11:30:00.258+00:00',
        alarmContent: '告警:主机功耗超过350W',
        assetName: 'yth-server1',
        location: '北京',
        metricType: 'power',
        ruleName: '主机功耗超过350W',
        alarmLevel: '一般',
        rule: '超过阈值',
        ipAddress: '192.168.1.100',
      },
      {
        alarmId: '4124b91efd9b451a9d180edcc30dbc14',
        assetId: '1953288357164609538',
        ruleId: '7f685607-6a72-42bf-a042-a4509ae69392',
        alarmTime: '2025-08-13T08:00:01.331+00:00',
        alarmContent: '告警:主机功耗超过350W',
        assetName: 'yth-server2',
        location: '北京',
        metricType: 'power',
        ruleName: '主机功耗超过350W',
        alarmLevel: '一般',
        rule: '超过阈值',
        ipAddress: '192.168.1.101',
      },
      {
        alarmId: 'c0594800d23b4890942ec7695303a707',
        assetId: '1953288357047169026',
        ruleId: '7f685607-6a72-42bf-a042-a4509ae69392',
        alarmTime: '2025-08-13T08:00:01.090+00:00',
        alarmContent: '告警:主机功耗超过350W',
        assetName: 'yth-server1',
        location: '北京',
        metricType: 'power',
        ruleName: '主机功耗超过350W',
        alarmLevel: '重要',
        rule: '超过阈值',
        ipAddress: '192.168.1.100',
      },
      {
        alarmId: 'd21b936dd7384d638fd0360e92ff6d12',
        assetId: '1953288357164609538',
        ruleId: '7f685607-6a72-42bf-a042-a4509ae69392',
        alarmTime: '2025-08-12T08:30:00.673+00:00',
        alarmContent: '告警:主机功耗超过350W',
        assetName: 'yth-server2',
        location: '北京',
        metricType: 'memory',
        ruleName: '内存使用率超过60%',
        alarmLevel: '严重',
        rule: '指标异常',
        ipAddress: '192.168.1.101',
      },
    ],
  },

  // 告警设置相关数据
  ALARM_SETTING: {
    LIST: [
      {
        alarmConfId: '7fa2e3ed-2246-4e1f-b5af-0624875f00fa',
        assetId: '1953288357047169026',
        ipAddress: '192.168.1.5',
        alarmHostOffline: false,
        alarmCpu: true,
        alarmMemory: true,
        alarmDisk: true,
        alarmTemp: true,
        alarmPowerConsump: true,
        alarmEnabled: true,
        lastUpdateTime: '2025-08-12T07:10:04.000+00:00',
        remark: null,
      },
      {
        alarmConfId: 'b8b92163-8d3a-480d-9a40-61acaade60f4',
        assetId: '1953288357164609538',
        ipAddress: '192.168.1.6',
        alarmHostOffline: false,
        alarmCpu: true,
        alarmMemory: true,
        alarmDisk: true,
        alarmTemp: true,
        alarmPowerConsump: true,
        alarmEnabled: true,
        lastUpdateTime: '2025-08-12T07:10:04.000+00:00',
        remark: null,
      },
      {
        alarmConfId: 'c9c03274-9e4b-5f2g-c6bg-1725986g11gb',
        assetId: '1953288357164609539',
        ipAddress: '192.168.1.7',
        alarmHostOffline: true,
        alarmCpu: false,
        alarmMemory: true,
        alarmDisk: false,
        alarmTemp: true,
        alarmPowerConsump: false,
        alarmEnabled: true,
        lastUpdateTime: '2025-08-12T08:15:30.000+00:00',
        remark: '测试配置',
      },
      {
        alarmConfId: 'd0d14385-af5c-6g3h-d7ch-2836097h22hc',
        assetId: '1953288357164609540',
        ipAddress: '192.168.1.8',
        alarmHostOffline: false,
        alarmCpu: false,
        alarmMemory: false,
        alarmDisk: false,
        alarmTemp: false,
        alarmPowerConsump: false,
        alarmEnabled: false,
        lastUpdateTime: '2025-08-12T09:20:45.000+00:00',
        remark: '全部关闭',
      },
    ],
  },

  // 驾驶舱相关数据
  DASHBOARD: {
    SAFE_OPERATION: 20, // 已安全运行天数
    TOTAL_DEVICES: {
      total: 182,
      monthlyGrowth: 15,
      currentMonth: 182,
    },
    TOTAL_HOSTS: {
      total: 10,
      monthlyGrowth: 100,
      currentMonth: 10,
    },
    CPU_CORES: 96,
    MEMORY_TOTAL: {
      averageMemory: 45.77835603193803,
      ZYCCINT02: 0,
      ZYCCINT01: 0,
      ZYCCRTS21: 0,
      ZYCCRTS11: 0,
      ZYCCRTS22: 0,
      'yth-server1': 503.56191635131836,
      ZYCCRTS12: 0,
      totalMemory: 503.56191635131836,
      ZYCCMCI21: 0,
      ZYCCMCI11: 0,
      ZYCCMCI22: 0,
      ZYCCMCI12: 0,
    },
    STORAGE_TOTAL: {
      ZYCCINT02: 0,
      ZYCCINT01: 0,
      ZYCCRTS21: 0,
      ZYCCRTS11: 0,
      ZYCCRTS22: 0,
      'yth-server1': 25.9873046875,
      ZYCCRTS12: 0,
      averageDisk: 2.3624822443181817,
      totalDisk: 25.9873046875,
      ZYCCMCI21: 0,
      ZYCCMCI11: 0,
      ZYCCMCI22: 0,
      ZYCCMCI12: 0,
    },
    SYSTEM_STATS: {
      totalCpuCores: 328,
      totalMemoryCapacity: '14.5T',
      totalStorage: '327.8G',
      totalHosts: 10,
      avgRoomTemperature: '23.5°C',
      avgRoomHumidity: '45%',
    },
    ONLINE_RATE: {
      deviceOnlineRate: 65.0,
      hostOnline: 20.0,
      hostOffline: 10.0,
      devicesToBeChecked: 5.0,
    },
    UPS_MONITORING: {
      ups1: {
        loadPower: 89.73,
        inputVoltage: 64.56,
        outputVoltage: 88.0,
      },
      ups2: {
        loadPower: 75.2,
        inputVoltage: 72.3,
        outputVoltage: 85.5,
      },
    },
  },

  // 动环监控相关数据
  DH_MONITOR: {
    ALERTS: [
      {
        id: 'alert-001',
        title: 'UPS电池组异常',
        description: 'UPS-1电池组电压偏低,可能存在老化问题',
        location: 'UPS机房',
        level: 'urgent',
        time: '14:15:32',
        status: 'active',
      },
      {
        id: 'alert-002',
        title: '温度超限警告',
        description: '服务器区2热通道温度达到29.5℃,接近阈值',
        location: '服务器区2',
        level: 'important',
        time: '13:42:18',
        status: 'active',
      },
      {
        id: 'alert-003',
        title: '门禁异常访问',
        description: '非工作时间访问尝试,已拒绝访问',
        location: '主机房入口',
        level: 'normal',
        time: '12:30:05',
        status: 'handled',
      },
      {
        id: 'alert-004',
        title: 'PDU负载波动',
        description: 'PDU-B01负载波动超过10%,当前负载82%',
        location: '服务器区1',
        level: 'normal',
        time: '11:15:47',
        status: 'active',
      },
    ],
    DEVICE_STATS: {
      onlineDevices: 128,
      onlineDevicesChange: 2,
      runningNormal: 98,
      runningNormalStatus: 'good',
      maintenanceDevices: 5,
      maintenanceStatus: 'planned',
      faultyDevices: 2,
      faultyStatus: 'needs_attention',
    },
    UPS_INFO: {
      ups1: {
        upsId: 'ups-001',
        name: 'UPS-1',
        loadPower: 89.73,
        inputVoltage: 64.56,
        outputVoltage: 88.0,
        batteryLevel: 85.5,
        temperature: 23.2,
        status: 'normal',
        lastUpdateTime: '2025-01-27T14:15:32Z',
      },
      ups2: {
        upsId: 'ups-002',
        name: 'UPS-2',
        loadPower: 75.2,
        inputVoltage: 72.3,
        outputVoltage: 85.5,
        batteryLevel: 92.1,
        temperature: 22.8,
        status: 'normal',
        lastUpdateTime: '2025-01-27T14:15:32Z',
      },
    },
    VIDEO_STREAMS: {
      camera1: {
        cameraId: 'cam-001',
        name: '主机房入口监控',
        streamUrl: '/机房监控视频.mp4',
        status: 'online',
        resolution: '1920x1080',
        fps: 25,
      },
      camera2: {
        cameraId: 'cam-002',
        name: '服务器区1监控',
        streamUrl: '/机房监控视频.mp4',
        status: 'online',
        resolution: '1920x1080',
        fps: 25,
      },
      camera3: {
        cameraId: 'cam-003',
        name: 'UPS机房监控',
        streamUrl: '/机房监控视频.mp4',
        status: 'online',
        resolution: '1920x1080',
        fps: 25,
      },
    },
  },
};

// 通用工具函数
export const MOCK_UTILS = {
  // 生成随机布尔值
  randomBool: () => Math.random() > 0.5,

  // 生成随机数字
  randomNumber: (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min,

  // 生成随机浮点数
  randomFloat: (min: number, max: number, decimals: number = 2) =>
    Number((Math.random() * (max - min) + min).toFixed(decimals)),

  // 从数组中随机选择元素
  randomChoice: <T>(array: T[]): T => array[Math.floor(Math.random() * array.length)],

  // 生成分页数据
  generatePagination: (data: any[], page: number, pageSize: number) => {
    const total = data.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const list = data.slice(startIndex, endIndex);

    return {
      total,
      list,
      pageNum: Number(page),
      pageSize: Number(pageSize),
      size: list.length,
      startRow: startIndex,
      endRow: endIndex - 1,
      pages: Math.ceil(total / pageSize),
      prePage: page > 1 ? page - 1 : 0,
      nextPage: page < Math.ceil(total / pageSize) ? page + 1 : 0,
      isFirstPage: page === 1,
      isLastPage: page >= Math.ceil(total / pageSize),
      hasPreviousPage: page > 1,
      hasNextPage: page < Math.ceil(total / pageSize),
      navigatePages: 8,
      navigatepageNums: [1],
      navigateFirstPage: 1,
      navigateLastPage: Math.ceil(total / pageSize),
    };
  },

  // 解析URL参数
  parseUrlParams: (url: string) => {
    const urlObj = new URL(url, 'http://localhost');
    const params: Record<string, string> = {};
    urlObj.searchParams.forEach((value, key) => {
      params[key] = value;
    });
    return params;
  },
};
