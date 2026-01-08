<template>
  <div class="dashboard-stats">
    <a-row :gutter="[16, 16]">
      <a-col :span="6" v-for="stat in statsCards" :key="stat.key">
        <a-card class="stat-card" :body-style="{ padding: '20px' }">
          <div class="stat-content">
            <div class="stat-icon" :style="{ backgroundColor: stat.color }">
              <component :is="stat.icon" />
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </div>
        </a-card>
      </a-col>

      <!-- 环境监控卡片 -->
      <a-col :span="6">
        <a-card class="environment-card">
          <div class="environment-content">
            <!-- 温度部分 -->
            <div class="environment-item">
              <div class="environment-icon temperature-icon">
                <ChromeOutlined />
              </div>
              <div class="environment-info">
                <div class="environment-label">
                  {{ $t('dashboard.stats.avgRoomTemperature') }}
                </div>
                <div class="environment-value">{{ statsData.avgRoomTemperature }}</div>
              </div>
            </div>

            <!-- 湿度部分 -->
            <div class="environment-item">
              <div class="environment-icon humidity-icon">
                <CloudOutlined />
              </div>
              <div class="environment-info">
                <div class="environment-label">{{ $t('dashboard.stats.avgRoomHumidity') }}</div>
                <div class="environment-value">{{ statsData.avgRoomHumidity }}</div>
              </div>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  SafetyCertificateOutlined,
  DesktopOutlined,
  ExclamationCircleOutlined,
  CiOutlined,
  HddOutlined,
  MonitorOutlined,
  ChromeOutlined,
  CloudOutlined,
} from '@ant-design/icons-vue';
import type { DashboardStatsData } from '../types';

interface Props {
  statsData: DashboardStatsData;
}

const props = defineProps<Props>();
const { t } = useI18n();

// 统计卡片配置
const statsCards = computed(() => [
  {
    key: 'safeOperationDays',
    label: t('dashboard.stats.safeOperationDays'),
    value: `${props.statsData.safeOperationDays} ${t('dashboard.stats.days')}`,
    icon: SafetyCertificateOutlined,
    color: '#52c41a',
  },
  {
    key: 'totalHosts',
    label: t('dashboard.stats.totalHosts'),
    value: props.statsData.totalHosts,
    icon: MonitorOutlined,
    color: '#722ed1',
  },
  {
    key: 'totalDevices',
    label: t('dashboard.stats.totalDevices'),
    value: props.statsData.totalDevices,
    icon: DesktopOutlined,
    color: '#1890ff',
  },
  {
    key: 'totalAlerts',
    label: t('dashboard.stats.totalAlerts'),
    value: props.statsData.totalAlerts,
    icon: ExclamationCircleOutlined,
    color: '#ff4d4f',
  },
  {
    key: 'totalMemoryCapacity',
    label: t('dashboard.stats.totalMemoryCapacity'),
    value: props.statsData.totalMemoryCapacity,
    icon: HddOutlined,
    color: '#13c2c2',
  },
  {
    key: 'totalStorage',
    label: t('dashboard.stats.totalStorage'),
    value: props.statsData.totalStorage,
    icon: HddOutlined,
    color: '#faad14',
  },
  {
    key: 'totalCpuCores',
    label: t('dashboard.stats.totalCpuCores'),
    value: props.statsData.totalCpuCores,
    icon: CiOutlined,
    color: '#722ed1',
  },
]);
</script>

<style scoped lang="less">
.dashboard-stats {
  .stat-card {
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

    .stat-content {
      display: flex;
      align-items: center;
      gap: 16px;

      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 24px;
      }

      .stat-info {
        flex: 1;

        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #262626;
          line-height: 1.2;
        }

        .stat-label {
          font-size: 14px;
          color: #8c8c8c;
          margin-top: 4px;
        }
      }
    }
  }

  .environment-card {
    height: 100%;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    display: flex;
    flex-direction: column;
    justify-content: center;

    .environment-content {
      display: flex;
      flex-direction: row;
      justify-content: space-around;
      gap: 16px;

      .environment-item {
        display: flex;
        align-items: center;
        gap: 12px;

        .environment-icon {
          width: 40px;
          height: 40px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 18px;

          &.temperature-icon {
            background-color: #1890ff;
          }

          &.humidity-icon {
            background-color: #52c41a;
          }
        }

        .environment-info {
          flex: 1;

          .environment-label {
            font-size: 14px;
            color: #8c8c8c;
            margin-bottom: 2px;
          }

          .environment-value {
            font-size: 18px;
            font-weight: bold;
            color: #262626;
            line-height: 1.2;
          }
        }
      }
    }
  }
}
</style>
