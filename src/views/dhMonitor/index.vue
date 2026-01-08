<template>
  <div class="com-wrap-container">
    <!-- Page Header -->
    <PageHeader :title="$t('dhMonitor.title')" :subtitle="$t('dhMonitor.subtitle')" />

    <!-- 页面加载状态 -->
    <div v-if="loading" class="loading-container">
      <a-spin size="large" />
      <p>{{ $t('common.loading') }}</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error-container">
      <a-result status="error" :title="$t('common.error')" :sub-title="error">
        <template #extra>
          <a-button type="primary" @click="initData">
            {{ $t('common.retry') }}
          </a-button>
        </template>
      </a-result>
    </div>

    <!-- 主要内容 -->
    <div v-else class="dh-monitor-content">
      <!-- 左侧面板 -->
      <div class="left-panel">
        <!-- 实时告警 -->
        <div class="alert-section">
          <div class="section-header">
            <h3>{{ $t('dhMonitor.realtimeAlerts.title') }}</h3>
            <div class="section-actions">
              <div class="alert-stats">
                <span class="urgent-count">
                  {{ $t('dhMonitor.realtimeAlerts.urgent') }}: {{ urgentCount }}
                </span>
                <span class="important-count">
                  {{ $t('dhMonitor.realtimeAlerts.important') }}: {{ importantCount }}
                </span>
              </div>
              <a-button type="text" size="small" @click="refreshAlerts" :loading="alertsLoading">
                <template #icon>
                  <ReloadOutlined />
                </template>
                {{ $t('common.refresh') }}
              </a-button>
            </div>
          </div>

          <div class="alert-list">
            <div
              v-for="alert in alerts"
              :key="alert.id"
              class="alert-item"
              :class="`alert-${alert.level}`"
            >
              <div class="alert-icon">
                <ExclamationCircleOutlined v-if="alert.level === 'urgent'" />
                <WarningOutlined v-else-if="alert.level === 'important'" />
                <InfoCircleOutlined v-else />
              </div>
              <div class="alert-content">
                <div class="alert-title">{{ alert.title }}</div>
                <div class="alert-description">{{ alert.description }}</div>
                <div class="alert-location">{{ alert.location }}</div>
                <div class="alert-time">{{ alert.time }}</div>
              </div>
              <div class="alert-actions">
                <a-button
                  v-if="alert.status === 'active'"
                  type="primary"
                  size="small"
                  @click="handleAlert(alert.id)"
                >
                  {{ $t('dhMonitor.realtimeAlerts.handle') }}
                </a-button>
                <a-tag v-else color="green">已处理</a-tag>
              </div>
            </div>

            <div v-if="alerts.length === 0" class="no-alerts">
              {{ $t('dhMonitor.realtimeAlerts.noAlerts') }}
            </div>
          </div>

          <div class="view-all-alerts">
            <a-button type="link" @click="viewAllAlerts">
              {{ $t('dhMonitor.realtimeAlerts.viewAll') }}
            </a-button>
          </div>
        </div>

        <!-- 设备状态统计 -->
        <div class="device-stats-section">
          <div class="section-header">
            <h3>{{ $t('dhMonitor.deviceStats.title') }}</h3>
            <a-button type="text" size="small" @click="refreshDeviceStats" :loading="statsLoading">
              <template #icon>
                <ReloadOutlined />
              </template>
              {{ $t('common.refresh') }}
            </a-button>
          </div>

          <div class="stats-grid">
            <div class="stat-card online-devices">
              <div class="stat-icon">
                <CheckCircleOutlined />
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ deviceStats.onlineDevices }}</div>
                <div class="stat-label">{{ $t('dhMonitor.deviceStats.onlineDevices') }}</div>
                <div class="stat-change positive">
                  ↑{{ $t('dhMonitor.deviceStats.changeFromYesterday') }}+{{
                    deviceStats.onlineDevicesChange
                  }}
                </div>
              </div>
            </div>

            <div class="stat-card running-normal">
              <div class="stat-icon">
                <CheckCircleOutlined />
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ deviceStats.runningNormal }}%</div>
                <div class="stat-label">{{ $t('dhMonitor.deviceStats.runningNormal') }}</div>
                <div class="stat-status" :class="deviceStats.runningNormalStatus">
                  {{ getDeviceStatusText(deviceStats.runningNormalStatus) }}
                </div>
              </div>
            </div>

            <div class="stat-card maintenance">
              <div class="stat-icon">
                <ClockCircleOutlined />
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ deviceStats.maintenanceDevices }}</div>
                <div class="stat-label">{{ $t('dhMonitor.deviceStats.maintenance') }}</div>
                <div class="stat-status" :class="deviceStats.maintenanceStatus">
                  {{ getMaintenanceStatusText(deviceStats.maintenanceStatus) }}
                </div>
              </div>
            </div>

            <div class="stat-card faulty">
              <div class="stat-icon">
                <ExclamationCircleOutlined />
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ deviceStats.faultyDevices }}</div>
                <div class="stat-label">{{ $t('dhMonitor.deviceStats.faulty') }}</div>
                <div class="stat-status" :class="deviceStats.faultyStatus">
                  {{ getFaultyStatusText(deviceStats.faultyStatus) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧3D场景 -->
      <div class="right-panel">
        <DhMonitor3D />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  ExclamationCircleOutlined,
  WarningOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons-vue';
import { PageHeader } from '@/components';
import DhMonitor3D from '@/components/DhMonitor3D/index.vue';
import { getDhMonitorAlerts, getDhMonitorDeviceStats } from '@/api/modules/dhMonitor';
import type { DhMonitorAlert, DhMonitorDeviceStats } from '@/types/api';
import { Modal } from 'ant-design-vue';

const { t } = useI18n();

// 响应式数据
const loading = ref(true);
const error = ref('');
const alerts = ref<DhMonitorAlert[]>([]);
const alertsLoading = ref(false);
const statsLoading = ref(false);
const deviceStats = ref<DhMonitorDeviceStats>({
  onlineDevices: 0,
  onlineDevicesChange: 0,
  runningNormal: 0,
  runningNormalStatus: 'good',
  maintenanceDevices: 0,
  maintenanceStatus: 'planned',
  faultyDevices: 0,
  faultyStatus: 'needs_attention',
});

// 自动刷新定时器
let refreshTimer: number | null = null;

// 计算属性
const urgentCount = computed(
  () =>
    alerts.value.filter((alert) => alert.level === 'urgent' && alert.status === 'active').length,
);

const importantCount = computed(
  () =>
    alerts.value.filter((alert) => alert.level === 'important' && alert.status === 'active').length,
);

// 获取告警数据
const fetchAlerts = async () => {
  try {
    alertsLoading.value = true;
    const response = await getDhMonitorAlerts();
    alerts.value = response.data as DhMonitorAlert[];
  } catch (err) {
    console.error('获取告警数据失败:', err);
    error.value = '获取告警数据失败';
  } finally {
    alertsLoading.value = false;
  }
};

// 获取设备统计数据
const fetchDeviceStats = async () => {
  try {
    statsLoading.value = true;
    const response = await getDhMonitorDeviceStats();
    deviceStats.value = response.data as DhMonitorDeviceStats;
  } catch (err) {
    console.error('获取设备统计数据失败:', err);
    error.value = '获取设备统计数据失败';
  } finally {
    statsLoading.value = false;
  }
};

// 刷新告警数据
const refreshAlerts = async () => {
  await fetchAlerts();
};

// 刷新设备统计数据
const refreshDeviceStats = async () => {
  await fetchDeviceStats();
};

// 处理告警
const handleAlert = (alertId: string) => {
  const alert = alerts.value.find((a) => a.id === alertId);
  if (!alert) return;

  // 显示确认对话框
  Modal.confirm({
    title: '确认处理告警',
    content: `确定要处理告警"${alert.title}"吗？`,
    okText: '确认',
    cancelText: '取消',
    onOk: () => {
      // 更新告警状态
      alert.status = 'handled';
      // 这里可以添加API调用
      console.log('处理告警:', alertId);
    },
  });
};

// 查看全部告警
const viewAllAlerts = () => {
  // TODO: 跳转到告警列表页面
  console.log('查看全部告警');
};

// 获取设备状态文本
const getDeviceStatusText = (status: string) => {
  switch (status) {
    case 'good':
      return t('dhMonitor.deviceStatus.good');
    case 'warning':
      return t('dhMonitor.deviceStatus.warning');
    case 'critical':
      return t('dhMonitor.deviceStatus.critical');
    default:
      return status;
  }
};

// 获取维护状态文本
const getMaintenanceStatusText = (status: string) => {
  switch (status) {
    case 'planned':
      return t('dhMonitor.deviceStatus.planned');
    case 'emergency':
      return t('dhMonitor.deviceStatus.emergency');
    default:
      return status;
  }
};

// 获取故障状态文本
const getFaultyStatusText = (status: string) => {
  switch (status) {
    case 'needs_attention':
      return t('dhMonitor.deviceStatus.needsAttention');
    case 'critical':
      return t('dhMonitor.deviceStatus.critical');
    default:
      return status;
  }
};

// 初始化数据
const initData = async () => {
  try {
    loading.value = true;
    error.value = '';
    await Promise.all([fetchAlerts(), fetchDeviceStats()]);
  } catch (err) {
    console.error('初始化数据失败:', err);
    error.value = '初始化数据失败';
  } finally {
    loading.value = false;
  }
};

// 启动自动刷新
const startAutoRefresh = () => {
  // 每30秒自动刷新一次
  refreshTimer = setInterval(async () => {
    await Promise.all([fetchAlerts(), fetchDeviceStats()]);
  }, 30000);
};

// 停止自动刷新
const stopAutoRefresh = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer);
    refreshTimer = null;
  }
};

// 生命周期
onMounted(() => {
  initData().then(() => {
    startAutoRefresh();
  });
});

// 组件卸载时清理定时器
onUnmounted(() => {
  stopAutoRefresh();
});
</script>

<style scoped lang="less">
.dh-monitor-page {
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
  padding: 10px;
}

.dh-monitor-content {
  flex: 1;
  display: flex;
  gap: 16px;
  padding: 16px;
  overflow: hidden;

  // 响应式布局
  @media (max-width: 1200px) {
    flex-direction: column;
    gap: 12px;
    padding: 12px;
  }
}

.left-panel {
  width: 400px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;

  // 响应式布局
  @media (max-width: 1200px) {
    width: 100%;
    max-height: 50vh;
  }

  @media (max-width: 768px) {
    max-height: 40vh;
    gap: 12px;
  }
}

.right-panel {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  // 响应式布局
  @media (max-width: 1200px) {
    min-height: 50vh;
  }

  @media (max-width: 768px) {
    min-height: 60vh;
  }
}

.alert-section,
.device-stats-section {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;

  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #262626;
  }

  .section-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 400px;
  background: #fff;
  border-radius: 8px;
  margin: 16px;

  p {
    margin-top: 16px;
    color: #666;
  }
}

.alert-stats {
  display: flex;
  gap: 12px;
  font-size: 12px;

  .urgent-count {
    color: #ff4d4f;
    font-weight: 600;
  }

  .important-count {
    color: #faad14;
    font-weight: 600;
  }
}

.alert-list {
  max-height: 400px;
  overflow-y: auto;
}

.alert-item {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 6px;
  border-left: 4px solid;
  background: #fafafa;

  &.alert-urgent {
    border-left-color: #ff4d4f;
    background: #fff2f0;
  }

  &.alert-important {
    border-left-color: #faad14;
    background: #fffbe6;
  }

  &.alert-normal {
    border-left-color: #52c41a;
    background: #f6ffed;
  }

  .alert-icon {
    margin-right: 12px;
    margin-top: 2px;
    font-size: 16px;

    .anticon {
      &.anticon-exclamation-circle {
        color: #ff4d4f;
      }

      &.anticon-exclamation-triangle {
        color: #faad14;
      }

      &.anticon-info-circle {
        color: #52c41a;
      }
    }
  }

  .alert-content {
    flex: 1;

    .alert-title {
      font-weight: 600;
      color: #262626;
      margin-bottom: 4px;
    }

    .alert-description {
      font-size: 12px;
      color: #666;
      margin-bottom: 4px;
    }

    .alert-location {
      font-size: 12px;
      color: #999;
      margin-bottom: 4px;
    }

    .alert-time {
      font-size: 12px;
      color: #999;
    }
  }

  .alert-actions {
    margin-left: 12px;
  }
}

.no-alerts {
  text-align: center;
  color: #999;
  padding: 40px 0;
}

.view-all-alerts {
  text-align: center;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  // 响应式布局
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 8px;
  }
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 6px;
  background: #fafafa;

  &.online-devices {
    background: #f6ffed;
    border: 1px solid #b7eb8f;
  }

  &.running-normal {
    background: #f6ffed;
    border: 1px solid #b7eb8f;
  }

  &.maintenance {
    background: #fffbe6;
    border: 1px solid #ffe58f;
  }

  &.faulty {
    background: #fff2f0;
    border: 1px solid #ffccc7;
  }

  .stat-icon {
    margin-right: 12px;
    font-size: 24px;

    .anticon {
      &.anticon-check-circle {
        color: #52c41a;
      }

      &.anticon-clock-circle {
        color: #faad14;
      }

      &.anticon-exclamation-circle {
        color: #ff4d4f;
      }
    }
  }

  .stat-content {
    flex: 1;

    .stat-value {
      font-size: 24px;
      font-weight: 600;
      color: #262626;
      line-height: 1;
      margin-bottom: 4px;
    }

    .stat-label {
      font-size: 12px;
      color: #666;
      margin-bottom: 4px;
    }

    .stat-change {
      font-size: 12px;
      font-weight: 600;

      &.positive {
        color: #52c41a;
      }

      &.negative {
        color: #ff4d4f;
      }
    }

    .stat-status {
      font-size: 12px;
      font-weight: 600;

      &.good {
        color: #52c41a;
      }

      &.warning {
        color: #faad14;
      }

      &.critical {
        color: #ff4d4f;
      }

      &.planned {
        color: #1890ff;
      }

      &.emergency {
        color: #ff4d4f;
      }

      &.needs_attention {
        color: #faad14;
      }
    }
  }
}
</style>
