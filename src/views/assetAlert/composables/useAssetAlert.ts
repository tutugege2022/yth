import { ref, reactive, onMounted, onUnmounted, computed, watch } from 'vue';
import { message } from 'ant-design-vue';
import { getAlertStats, getAlertList, getAllAlertList } from '@/api/modules/assets';
import { exportCurrentPageData } from '@/utils/exportUtils';
import type { AlertStat, AlertInfo, UseAssetAlertReturn, ExportResult } from '../types';
import type { AlertQueryParams, AlertStatsData } from '@/types/api';
import { REFRESH_CONFIG } from '@/utils/refreshConfig';
import { handleApiError } from '@/utils/error';
import { useAutoRefresh } from '@/composables/useAutoRefresh';

// Error handling moved to utils/error

// Cache management
const cache = {
  stats: null as AlertStat[] | null,
  statsTimestamp: 0,
  cacheDuration: 5 * 60 * 1000, // 5 minutes
};

/**
 * Convert API data to component format
 */
const convertAlertStatsData = (data: AlertStatsData): AlertStat[] => {
  const calculateChange = (
    current: number,
    yesterday: number,
  ): { change: number; changeType: 'increase' | 'decrease' } => {
    if (yesterday === 0) {
      return { change: current > 0 ? 100 : 0, changeType: current > 0 ? 'increase' : 'decrease' };
    }
    const change = Number((((current - yesterday) / yesterday) * 100).toFixed(2));
    return { change: Math.abs(change), changeType: change >= 0 ? 'increase' : 'decrease' };
  };

  const generalChange = calculateChange(data.general.count, data.general.yesterdayCount);
  const importantChange = calculateChange(data.important.count, data.important.yesterdayCount);
  const criticalChange = calculateChange(data.serious.count, data.serious.yesterdayCount);

  return [
    {
      type: 'general',
      count: data.general.count,
      change: generalChange.change,
      changeType: generalChange.changeType,
    },
    {
      type: 'important',
      count: data.important.count,
      change: importantChange.change,
      changeType: importantChange.changeType,
    },
    {
      type: 'critical',
      count: data.serious.count,
      change: criticalChange.change,
      changeType: criticalChange.changeType,
    },
  ];
};

/**
 * Asset Alert data management composable
 * Provides reactive data management, caching, and error handling for asset alerts
 */
export function useAssetAlert(): UseAssetAlertReturn {
  // Reactive data with proper typing
  const loading = ref<boolean>(false);
  const alertStats = ref<AlertStat[]>([]);
  const alertList = ref<AlertInfo[]>([]);
  const total = ref<number>(0);
  const currentPage = ref<number>(1);
  const pageSize = ref<number>(10);
  const error = ref<string | null>(null);

  // Auto refresh (shared composable)
  const { isAutoRefreshEnabled, startAutoRefresh, stopAutoRefresh } = useAutoRefresh({
    intervalMs: REFRESH_CONFIG.TABLE_REFRESH_INTERVAL,
    enabledByDefault: REFRESH_CONFIG.ENABLE_AUTO_REFRESH,
    onTick: () => {
      fetchAlertStats(true);
      fetchAlertList(false);
    },
  });

  // Search conditions with new API parameters
  const searchForm = reactive<AlertQueryParams>({
    pageNum: 1,
    pageSize: 10,
    alarmLevel: '',
    rule: '',
    metricType: '',
    startTime: '',
    endTime: '',
    sortField: 'alarmTime',
    sortOrder: 'desc',
  });

  // Sorting state
  const sortField = ref<string | null>('alarmTime');
  const sortOrder = ref<'asc' | 'desc'>('desc');

  // Computed properties for optimization
  const hasValidSearchParams = computed(() => {
    return (
      !!searchForm.alarmLevel ||
      !!searchForm.rule ||
      !!searchForm.metricType ||
      !!searchForm.startTime ||
      !!searchForm.endTime
    );
  });

  const isCacheValid = computed(() => {
    return cache.stats && Date.now() - cache.statsTimestamp < cache.cacheDuration;
  });

  /**
   * Fetch alert statistics with caching
   */
  const fetchAlertStats = async (forceRefresh: boolean = false): Promise<void> => {
    try {
      // Use cache if valid (unless force refresh)
      if (!forceRefresh && isCacheValid.value && cache.stats) {
        alertStats.value = cache.stats;
        return;
      }

      const response = await getAlertStats();
      const statsData = response.data;

      // Convert API data to component format
      const stats = convertAlertStatsData(statsData);

      // Update cache
      cache.stats = stats;
      cache.statsTimestamp = Date.now();

      alertStats.value = stats;
      error.value = null;
    } catch (err) {
      handleApiError(err, 'Fetch alert statistics');
      error.value = 'Failed to fetch alert statistics';
    }
  };

  /**
   * Fetch alert list with new API structure
   */
  const fetchAlertList = async (showLoading: boolean = true): Promise<void> => {
    try {
      if (showLoading) {
        loading.value = true;
      }
      error.value = null;

      const params: AlertQueryParams = {
        ...searchForm,
        pageNum: currentPage.value,
        pageSize: pageSize.value,
        sortField: sortField.value,
        sortOrder: sortOrder.value,
      };

      const response = await getAlertList(params);
      // New API returns data directly with list and total
      alertList.value = response.data.records;
      total.value = response.data.total;
    } catch (err) {
      handleApiError(err, 'Fetch alert list');
      error.value = 'Failed to fetch alert list';
    } finally {
      if (showLoading) {
        loading.value = false;
      }
    }
  };

  // Auto refresh controls provided by useAutoRefresh

  /**
   * Search with validation and optimization
   */
  const handleSearch = (): void => {
    currentPage.value = 1;
    searchForm.pageNum = 1;
    fetchAlertList(true);
    if (isAutoRefreshEnabled.value) {
      startAutoRefresh();
    }
  };

  /**
   * Export current page data with error handling
   */
  const handleExport = async (): Promise<void> => {
    try {
      loading.value = true;

      if (alertList.value.length === 0) {
        message.warning('No data to export');
        return;
      }

      const result: ExportResult = exportCurrentPageData(alertList.value, 'asset-alerts');

      if (result.success && result.filename) {
        message.success(`Export successful: ${result.filename}`);
      } else {
        message.error(`Export failed: ${result.error || 'No data to export'}`);
      }
    } catch (err) {
      handleApiError(err, 'Export');
    } finally {
      loading.value = false;
    }
  };

  /**
   * Export all data with progress indication
   */
  const handleExportAll = async (): Promise<void> => {
    try {
      loading.value = true;

      // Get current search conditions (excluding pagination parameters)
      const exportParams = {
        alarmLevel: searchForm.alarmLevel,
        rule: searchForm.rule,
        metricType: searchForm.metricType,
        startTime: searchForm.startTime,
        endTime: searchForm.endTime,
      };

      // Get all data
      const response = await getAllAlertList(exportParams);
      const allData = response.data.records;

      if (allData.length === 0) {
        message.warning('No data to export');
        return;
      }

      // Export all data
      const result: ExportResult = exportCurrentPageData(allData, 'asset-alerts-all');

      if (result.success && result.filename) {
        message.success(`Export successful: ${result.filename}`);
      } else {
        message.error(`Export failed: ${result.error || 'Export failed'}`);
      }
    } catch (err) {
      handleApiError(err, 'Export all data');
    } finally {
      loading.value = false;
    }
  };

  /**
   * Handle page change with validation
   */
  const handlePageChange = (page: number, size: number): void => {
    if (page < 1 || size < 1) {
      console.warn('Invalid pagination parameters');
      return;
    }

    currentPage.value = page;
    pageSize.value = size;
    searchForm.pageNum = page;
    searchForm.pageSize = size;

    fetchAlertList(true);
    if (isAutoRefreshEnabled.value) {
      startAutoRefresh();
    }
  };

  /**
   * Handle table sort change
   */
  const handleSortChange = (field: string, order?: 'asc' | 'desc'): void => {
    // If clicking the same field, toggle order; otherwise, set new field with desc order
    if (sortField.value === field) {
      sortOrder.value = order || (sortOrder.value === 'asc' ? 'desc' : 'asc');
    } else {
      sortField.value = field;
      sortOrder.value = order || 'desc';
    }

    // Update search form
    searchForm.sortField = sortField.value;
    searchForm.sortOrder = sortOrder.value;

    // Reset to first page when sorting changes
    currentPage.value = 1;
    searchForm.pageNum = 1;

    // Fetch data with new sort parameters
    fetchAlertList(true);
    if (isAutoRefreshEnabled.value) {
      startAutoRefresh();
    }
  };

  // AI对话相关状态
  const aiChatVisible = ref(false);
  const currentAlertInfo = ref<AlertInfo | null>(null);

  /**
   * Handle alert action with confirmation
   */
  const handleAlert = (record: AlertInfo): void => {
    console.log('Handle alert:', record);
    currentAlertInfo.value = record;
    aiChatVisible.value = true;
  };

  /**
   * 关闭AI对话
   */
  const closeAiChat = (): void => {
    aiChatVisible.value = false;
    currentAlertInfo.value = null;
  };

  /**
   * Clear error state
   */
  const clearError = (): void => {
    error.value = null;
  };

  /**
   * Reset search form
   */
  const resetSearch = (): void => {
    Object.assign(searchForm, {
      pageNum: 1,
      pageSize: 10,
      alarmLevel: '',
      rule: '',
      metricType: '',
      startTime: '',
      endTime: '',
      sortField: 'alarmTime',
      sortOrder: 'desc',
    });
    currentPage.value = 1;
    pageSize.value = 10;
    sortField.value = 'alarmTime';
    sortOrder.value = 'desc';
  };

  // Watch for search form changes to auto-refresh when needed
  watch(
    () => [
      searchForm.alarmLevel,
      searchForm.rule,
      searchForm.metricType,
      searchForm.startTime,
      searchForm.endTime,
    ],
    () => {
      // Auto-refresh when search criteria change
      if (hasValidSearchParams.value) {
        handleSearch();
      }
    },
    { deep: true },
  );

  // Initialization
  onMounted(() => {
    fetchAlertStats();
    fetchAlertList(true);
    if (isAutoRefreshEnabled.value) {
      startAutoRefresh();
    }
  });

  onUnmounted(() => {
    stopAutoRefresh();
  });

  return {
    loading,
    alertStats,
    alertList,
    total,
    currentPage,
    pageSize,
    searchForm,
    // Sorting state
    sortField,
    sortOrder,
    handleSearch,
    handleExport,
    handleExportAll,
    handlePageChange,
    handleSortChange,
    handleAlert,
    // Auto refresh API (optional usage in view)
    isAutoRefreshEnabled,
    startAutoRefresh,
    stopAutoRefresh,
    // AI对话相关
    aiChatVisible,
    currentAlertInfo,
    closeAiChat,
    // Additional utility functions
    error: computed(() => error.value),
    clearError,
    resetSearch,
    hasValidSearchParams,
  };
}
