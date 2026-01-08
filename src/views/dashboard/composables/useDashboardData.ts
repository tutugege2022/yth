import { reactive, onUnmounted } from 'vue';
import {
  getDashboardSafeOperation,
  getDashboardTotalDevices,
  getDashboardTotalHosts,
  getDashboardTotalAlerts,
  getDashboardCpuCores,
  getDashboardMemoryCapacity,
  getDashboardStorage,
  getDashboardSystemStats,
  getDashboardOnlineRate,
  getDashboardUpsMonitoring,
  getDashboardAlerts,
} from '@/api/modules/dashboard';
import type { DashboardState } from '../types';
import type { DashboardOnlineRate, DashboardUpsMonitoring, AlarmLevel } from '@/types/api';
import {
  STATS_REFRESH_INTERVAL,
  ONLINE_RATE_REFRESH_INTERVAL,
  ALERT_REFRESH_INTERVAL,
} from '../constants';

/**
 * Dashboard data management composable
 */
export function useDashboardData() {
  // Page state
  const state = reactive<DashboardState>({
    statsData: {
      safeOperationDays: 0,
      totalDevices: 0,
      totalAlerts: 0,
      totalCpuCores: 0,
      totalMemoryCapacity: '',
      totalStorage: '',
      totalHosts: 0,
      avgRoomTemperature: '',
      avgRoomHumidity: '',
    },
    onlineRateData: {
      labels: {},
      stats: {},
    },
    upsData: {
      ups1: { loadPower: 0, inputVoltage: 0, outputVoltage: 0 },
      ups2: { loadPower: 0, inputVoltage: 0, outputVoltage: 0 },
    },
    alertData: [],
    loading: false,
    error: null,
  });

  // Auto-refresh timers
  let alertRefreshTimer: number | null = null;
  let totalAlertsRefreshTimer: number | null = null;
  let statsRefreshTimer: number | null = null;
  let onlineRateRefreshTimer: number | null = null;

  /**
   * Get current date range for alerts (today 00:00:00 to current time)
   * Backend expects a Date, use formatted string 'YYYY-MM-DD HH:mm:ss'
   */
  const getAlertDateRange = () => {
    const now = new Date();

    const pad = (n: number) => String(n).padStart(2, '0');
    const format = (d: Date) => {
      const y = d.getFullYear();
      const m = pad(d.getMonth() + 1);
      const day = pad(d.getDate());
      const hh = pad(d.getHours());
      const mm = pad(d.getMinutes());
      const ss = pad(d.getSeconds());
      return `${y}-${m}-${day} ${hh}:${mm}:${ss}`;
    };

    // 今天 00:00:00
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);

    return {
      startTime: format(todayStart),
      endTime: format(now),
      pageNum: 0,
      pageSize: 1000,
    };
  };

  /**
   * Fetch alert data with auto-refresh
   */
  const fetchAlertData = async () => {
    try {
      const params = getAlertDateRange();
      const response = await getDashboardAlerts(params);
      // 为告警数据添加序号并确保类型正确
      state.alertData = response.data.records.map((alert, index) => ({
        ...alert,
        alarmLevel: alert.alarmLevel as AlarmLevel,
        serialNo: index + 1,
      }));
    } catch (error) {
      console.error('Failed to fetch alert data:', error);
      // 仅通过console输出错误，不在页面中提示报错
    }
  };

  /**
   * Fetch total alerts data only
   */
  const fetchTotalAlerts = async () => {
    try {
      const response = await getDashboardTotalAlerts();
      if (response.data && response.data.total) {
        state.statsData.totalAlerts = response.data.total.count;
      }
    } catch (error) {
      console.error('Failed to fetch total alerts:', error);
      // 仅通过console输出错误，不在页面中提示报错
    }
  };

  /**
   * Start auto-refresh for alerts (every 1 minute)
   */
  const startAlertAutoRefresh = () => {
    // Clear existing timer
    if (alertRefreshTimer) {
      clearInterval(alertRefreshTimer);
    }

    // Fetch initial data
    fetchAlertData();

    // Set up auto-refresh every 5 seconds
    alertRefreshTimer = setInterval(() => {
      fetchAlertData();
    }, ALERT_REFRESH_INTERVAL);
  };

  /**
   * Start auto-refresh for total alerts (every 1 minute)
   */
  const startTotalAlertsAutoRefresh = () => {
    // Clear existing timer
    if (totalAlertsRefreshTimer) {
      clearInterval(totalAlertsRefreshTimer);
    }

    // Fetch initial data
    fetchTotalAlerts();

    // Set up auto-refresh every 5 seconds
    totalAlertsRefreshTimer = setInterval(() => {
      fetchTotalAlerts();
    }, STATS_REFRESH_INTERVAL);
  };

  /**
   * Stop auto-refresh for alerts
   */
  const stopAlertAutoRefresh = () => {
    if (alertRefreshTimer) {
      clearInterval(alertRefreshTimer);
      alertRefreshTimer = null;
    }
  };

  /**
   * Stop auto-refresh for total alerts
   */
  const stopTotalAlertsAutoRefresh = () => {
    if (totalAlertsRefreshTimer) {
      clearInterval(totalAlertsRefreshTimer);
      totalAlertsRefreshTimer = null;
    }
  };

  /**
   * Fetch statistics data (告警总数、机房平均温度、机房平均湿度)
   */
  const fetchStatsData = async () => {
    try {
      const [totalAlertsRes, systemStatsRes] = await Promise.allSettled([
        getDashboardTotalAlerts(),
        getDashboardSystemStats(),
      ]);

      // 更新告警总数
      if (totalAlertsRes.status === 'fulfilled' && totalAlertsRes.value.data?.total) {
        state.statsData.totalAlerts = totalAlertsRes.value.data.total.count;
      }

      // 更新机房平均温度和湿度
      if (systemStatsRes.status === 'fulfilled') {
        state.statsData.avgRoomTemperature = systemStatsRes.value.data.avgRoomTemperature;
        state.statsData.avgRoomHumidity = systemStatsRes.value.data.avgRoomHumidity;
      }
    } catch (error) {
      console.error('Failed to fetch stats data:', error);
      // 仅通过console输出错误，不在页面中提示报错
    }
  };

  /**
   * Fetch online rate data
   */
  const fetchOnlineRateData = async () => {
    try {
      const response = await getDashboardOnlineRate();
      state.onlineRateData = response.data;
    } catch (error) {
      console.error('Failed to fetch online rate data:', error);
      // 仅通过console输出错误，不在页面中提示报错
    }
  };

  /**
   * Start auto-refresh for statistics data (every 5 seconds)
   */
  const startStatsAutoRefresh = () => {
    // Clear existing timer
    if (statsRefreshTimer) {
      clearInterval(statsRefreshTimer);
    }

    // Fetch initial data
    fetchStatsData();

    // Set up auto-refresh every 5 seconds
    statsRefreshTimer = setInterval(() => {
      fetchStatsData();
    }, STATS_REFRESH_INTERVAL);
  };

  /**
   * Start auto-refresh for online rate data (every 5 seconds)
   */
  const startOnlineRateAutoRefresh = () => {
    // Clear existing timer
    if (onlineRateRefreshTimer) {
      clearInterval(onlineRateRefreshTimer);
    }

    // Fetch initial data
    fetchOnlineRateData();

    // Set up auto-refresh every 5 seconds
    onlineRateRefreshTimer = setInterval(() => {
      fetchOnlineRateData();
    }, ONLINE_RATE_REFRESH_INTERVAL);
  };

  /**
   * Stop auto-refresh for statistics data
   */
  const stopStatsAutoRefresh = () => {
    if (statsRefreshTimer) {
      clearInterval(statsRefreshTimer);
      statsRefreshTimer = null;
    }
  };

  /**
   * Stop auto-refresh for online rate data
   */
  const stopOnlineRateAutoRefresh = () => {
    if (onlineRateRefreshTimer) {
      clearInterval(onlineRateRefreshTimer);
      onlineRateRefreshTimer = null;
    }
  };

  /**
   * Get dashboard data
   */
  const fetchDashboardData = async () => {
    try {
      state.loading = true;
      state.error = null;

      const [
        safeOperationRes,
        totalDevicesRes,
        totalHostsRes,
        cpuCoresRes,
        memoryCapacityRes,
        storageRes,
        systemStatsRes,
        onlineRateRes,
        upsRes,
      ] = await Promise.allSettled([
        getDashboardSafeOperation(),
        getDashboardTotalDevices(),
        getDashboardTotalHosts(),
        getDashboardCpuCores(),
        getDashboardMemoryCapacity(),
        getDashboardStorage(),
        getDashboardSystemStats(),
        getDashboardOnlineRate(),
        getDashboardUpsMonitoring(),
      ]);

      // Merge statistics data with new granular API responses
      state.statsData = {
        safeOperationDays:
          safeOperationRes.status === 'fulfilled' ? safeOperationRes.value.data : 0,
        totalDevices: totalDevicesRes.status === 'fulfilled' ? totalDevicesRes.value.data.total : 0,
        totalAlerts: 0,
        totalCpuCores: cpuCoresRes.status === 'fulfilled' ? cpuCoresRes.value.data : 0,
        totalMemoryCapacity: `${memoryCapacityRes.status === 'fulfilled' ? memoryCapacityRes.value.data.totalMemory.toFixed(2) : 0} GB`,
        totalStorage: `${storageRes.status === 'fulfilled' ? storageRes.value.data.totalDisk.toFixed(2) : 0} TB`,
        totalHosts: totalHostsRes.status === 'fulfilled' ? totalHostsRes.value.data.total : 0,
        avgRoomTemperature:
          systemStatsRes.status === 'fulfilled' ? systemStatsRes.value.data.avgRoomTemperature : '',
        avgRoomHumidity:
          systemStatsRes.status === 'fulfilled' ? systemStatsRes.value.data.avgRoomHumidity : '',
      };

      state.onlineRateData =
        onlineRateRes.status === 'fulfilled'
          ? onlineRateRes.value.data
          : ({} as DashboardOnlineRate);
      state.upsData =
        upsRes.status === 'fulfilled' ? upsRes.value.data : ({} as DashboardUpsMonitoring);

      // Start auto-refresh for all data
      startAlertAutoRefresh();
      startTotalAlertsAutoRefresh();
      startStatsAutoRefresh();
      startOnlineRateAutoRefresh();

      console.log('Dashboard data fetched successfully');
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // 仅通过console输出错误，不在页面中提示报错
      // state.error = error instanceof Error ? error.message : t('dashboard.error.title');
    } finally {
      state.loading = false;
    }
  };

  /**
   * Refresh data
   */
  const refreshData = () => {
    fetchDashboardData();
  };

  /**
   * Clear error state
   */
  const clearError = () => {
    state.error = null;
  };

  // Cleanup on unmount
  onUnmounted(() => {
    stopAlertAutoRefresh();
    stopTotalAlertsAutoRefresh();
    stopStatsAutoRefresh();
    stopOnlineRateAutoRefresh();
  });

  return {
    state,
    fetchDashboardData,
    refreshData,
    clearError,
    fetchAlertData,
    fetchTotalAlerts,
    fetchStatsData,
    fetchOnlineRateData,
    startAlertAutoRefresh,
    stopAlertAutoRefresh,
    startTotalAlertsAutoRefresh,
    stopTotalAlertsAutoRefresh,
    startStatsAutoRefresh,
    stopStatsAutoRefresh,
    startOnlineRateAutoRefresh,
    stopOnlineRateAutoRefresh,
  };
}
