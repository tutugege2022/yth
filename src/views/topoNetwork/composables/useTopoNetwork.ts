import { ref, reactive, computed } from 'vue';
import type { TopoType, TopoData, FilterStatus } from '../types';
import { MOCK_DATA_CONFIG, transformApiDataToTopoData } from '../constants';
import { getTopoHostList } from '@/api/modules/assets';

// 响应式状态
const currentType = ref<TopoType>('server');
const currentFilter = ref<FilterStatus>('all');
const topoData = reactive<Record<TopoType, TopoData>>({
  server: { nodes: [], connections: [], total: 0 },
  network: { nodes: [], connections: [], total: 0 },
  port: { nodes: [], connections: [], total: 0 },
});
const loading = ref(false);

// 计算属性
const currentData = computed(() => topoData[currentType.value]);

// 状态统计
const statusStats = computed(() => {
  const data = currentData.value;
  const stats = {
    online: 0,
    warning: 0,
    offline: 0,
    total: data.nodes.length,
  };

  data.nodes.forEach((node) => {
    if (node.status === 'online') stats.online++;
    else if (node.status === 'alarm') stats.warning++;
    else if (node.status === 'offline') stats.offline++;
  });

  return stats;
});

const filteredData = computed(() => {
  const data = currentData.value;
  if (currentFilter.value === 'all') {
    return data;
  }

  let filteredNodes = data.nodes.filter((node) => {
    if (currentFilter.value === 'online') {
      // 在线状态包含 online 和 warning
      return node.status === 'online' || node.status === 'alarm';
    } else if (currentFilter.value === 'offline') {
      return node.status === 'offline';
    }
    return true;
  });

  // 如果是"已下线"状态，需要包含第一条数据源节点（通常是云节点或路由器）以便连接线显示
  if (currentFilter.value === 'offline' && data.nodes.length > 0) {
    const firstNode = data.nodes[0]; // 第一条数据源节点
    if (!filteredNodes.find((node) => node.id === firstNode.id)) {
      filteredNodes.unshift(firstNode);
    }
  }

  const filteredConnections = data.connections.filter((conn) => {
    if (currentFilter.value === 'online') {
      // 在线状态包含 online 和 warning
      return conn.status === 'online' || conn.status === 'alarm';
    } else if (currentFilter.value === 'offline') {
      return conn.status === 'offline';
    }
    return true;
  });

  return {
    ...data,
    nodes: filteredNodes,
    connections: filteredConnections,
    total: filteredNodes.length,
  };
});

// 方法
const fetchTopoData = async (type: TopoType, filter: FilterStatus = 'all') => {
  loading.value = true;

  try {
    // 调用接口获取主机列表数据
    const response = await getTopoHostList({
      pageNum: 1,
      pageSize: 1000,
    });

    if (response.data && response.data && response.data.records) {
      // 转换接口数据为拓扑图数据格式
      const transformedData = transformApiDataToTopoData(response.data.records, type);

      topoData[type] = {
        nodes: transformedData.nodes,
        connections: transformedData.connections,
        total: transformedData.total,
      };
    } else {
      // 如果接口调用失败，使用模拟数据作为备选
      console.warn('接口调用失败，使用模拟数据');
      const mockData = MOCK_DATA_CONFIG[type];
      topoData[type] = {
        nodes: mockData.nodes,
        connections: mockData.connections,
        total: mockData.total,
      };
    }

    currentType.value = type;
    currentFilter.value = filter;
  } catch (error) {
    console.error('获取拓扑图数据失败:', error);
    // 出错时使用模拟数据
    const mockData = MOCK_DATA_CONFIG[type];
    topoData[type] = {
      nodes: mockData.nodes,
      connections: mockData.connections,
      total: mockData.total,
    };
  } finally {
    loading.value = false;
  }
};

const refreshData = () => {
  fetchTopoData(currentType.value, currentFilter.value);
};

const changeFilter = (filter: FilterStatus) => {
  currentFilter.value = filter;
};

const changeType = (type: TopoType) => {
  if (type !== currentType.value) {
    fetchTopoData(type, currentFilter.value);
  }
};

// 导出
export const useTopoNetwork = () => {
  return {
    // 状态
    currentType,
    currentFilter,
    topoData,
    loading,
    currentData,
    filteredData,
    statusStats,

    // 方法
    fetchTopoData,
    refreshData,
    changeFilter,
    changeType,
  };
};
