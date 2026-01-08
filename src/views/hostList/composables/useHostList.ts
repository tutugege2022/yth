import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { message } from 'ant-design-vue';
import { getHostList } from '@/api/modules/assets';
import { REFRESH_CONFIG } from '@/utils/refreshConfig';
import { useAutoRefresh } from '@/composables/useAutoRefresh';
import type { HostDevice } from '@/types/api';

export function useHostList() {
  // 响应式数据
  const loading = ref(false);
  const hostList = ref<HostDevice[]>([]);
  const total = ref(0);
  const currentPage = ref(1);
  const pageSize = ref(10);

  // 定时刷新相关（公共组合式）
  const { isAutoRefreshEnabled, startAutoRefresh, stopAutoRefresh, toggleAutoRefresh } =
    useAutoRefresh({
      intervalMs: REFRESH_CONFIG.TABLE_REFRESH_INTERVAL,
      enabledByDefault: REFRESH_CONFIG.ENABLE_AUTO_REFRESH,
      onTick: () => fetchHostList(false),
    });

  // 搜索条件（更新查询参数名称）
  const searchForm = reactive({
    pageNum: 1, // 改为 pageNum
    pageSize: 10,
    operatingSystem: '', // 改为 operatingSystem
    assetName: '', // 改为 assetName
  });

  // 启停/切换由 useAutoRefresh 提供

  // 手动刷新
  const handleManualRefresh = () => {
    fetchHostList();
  };

  // 获取主机列表（新接口格式）
  const fetchHostList = async (showLoading = true) => {
    try {
      if (showLoading) {
        loading.value = true;
      }
      const params = {
        pageNum: currentPage.value, // 使用 pageNum
        pageSize: pageSize.value,
      } as any;

      if (searchForm.operatingSystem) {
        params.operatingSystem = searchForm.operatingSystem;
      }

      if (searchForm.assetName) {
        params.assetName = searchForm.assetName;
      }

      const response = await getHostList(params);
      // 新接口返回 data.records / total / size / current
      const data = (response as any).data as any;
      const records: any[] = data.records ?? [];

      const mapped: HostDevice[] = records.map((r, idx) => {
        // 操作系统映射
        const osFamily: string = r.osType || '';
        let systemType: HostDevice['systemType'] = 'Other';
        if (/linux/i.test(osFamily)) systemType = 'Linux';
        else if (/windows/i.test(osFamily)) systemType = 'Windows';
        else if (/mac|darwin|os x/i.test(osFamily)) systemType = 'Mac';

        // 百分比值夹紧到 0-100
        const clamp = (v: number) =>
          Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : 0;

        return {
          id: `${r.ip || r.instance || 'row'}_${idx}`,
          name: r.assetName || r.ip || '-',
          ip: r.ip || '-',
          systemType,
          // 兼容旧字段（用于现有组件）
          memory: clamp(r.memoryUsage),
          cpu: clamp(r.cpuUsage),
          memoryUtilization: clamp(r.memoryUsage),
          diskUsage: clamp(r.diskUsage),
          temperature: Number(r.cpuTemperature) || 0,
          voltage: Number(r.motherboardVoltage) || 0,
          fanStatus: 'normal',
          // 新增字段
          memoryTotal: Number(r.memoryTotal) || 0,
          cpuCores: Number(r.cpuCores) || 0,
          cpuUsage: clamp(r.cpuUsage) || 0,
          networkInSpeed: Number(r.networkInSpeed) || 0,
          networkOutSpeed: Number(r.networkOutSpeed) || 0,
          systemPowerConsumption: Number(r.systemPowerConsumption) || 0,
          cpuTemperature: Number(r.cpuTemperature) || 0,
          motherboardVoltage: Number(r.motherboardVoltage) || 0,
        } as HostDevice;
      });

      hostList.value = mapped;
      total.value = Number(data.total) || mapped.length;
      pageSize.value = Number(data.size) || pageSize.value;
      currentPage.value = Number(data.current) || currentPage.value;
    } catch (error) {
      console.error('获取主机列表失败:', error);
      message.error('获取主机列表失败');
    } finally {
      if (showLoading) {
        loading.value = false;
      }
    }
  };

  // 搜索
  const handleSearch = () => {
    currentPage.value = 1;
    searchForm.pageNum = 1; // 使用 pageNum
    fetchHostList(true); // 搜索时显示loading
    // 搜索后重新启动定时刷新
    if (isAutoRefreshEnabled.value) {
      startAutoRefresh();
    }
  };

  // 重置搜索
  const handleReset = () => {
    searchForm.operatingSystem = ''; // 使用 operatingSystem
    searchForm.assetName = ''; // 使用 assetName
    currentPage.value = 1;
    searchForm.pageNum = 1; // 使用 pageNum
    fetchHostList(true); // 重置时显示loading
    // 重置后重新启动定时刷新
    if (isAutoRefreshEnabled.value) {
      startAutoRefresh();
    }
  };

  // 分页变化
  const handlePageChange = (page: number, size: number) => {
    currentPage.value = page;
    pageSize.value = size;
    searchForm.pageNum = page; // 使用 pageNum
    searchForm.pageSize = size;
    fetchHostList(true); // 分页时显示loading
    // 分页后重新启动定时刷新
    if (isAutoRefreshEnabled.value) {
      startAutoRefresh();
    }
  };

  // 初始化
  onMounted(() => {
    fetchHostList(true); // 初始化时显示loading
    // 启动定时刷新
    if (isAutoRefreshEnabled.value) {
      startAutoRefresh();
    }
  });

  // 清理定时器
  onUnmounted(() => {
    stopAutoRefresh();
  });

  return {
    loading,
    hostList,
    total,
    currentPage,
    pageSize,
    searchForm,
    isAutoRefreshEnabled,
    fetchHostList,
    handleSearch,
    handleReset,
    handlePageChange,
    handleManualRefresh,
    toggleAutoRefresh,
    startAutoRefresh,
    stopAutoRefresh,
  };
}
