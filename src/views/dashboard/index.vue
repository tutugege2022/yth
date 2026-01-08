<template>
  <div class="com-wrap-container">
    <!-- Page Header -->
    <PageHeader :title="$t('dashboard.title')" />

    <!-- Loading State -->
    <div v-if="state.loading" class="loading-container">
      <a-spin size="large" />
      <div class="loading-text">{{ $t('dashboard.loading') }}</div>
    </div>

    <!-- Error State -->
    <div v-else-if="state.error" class="error-container">
      <a-result status="error" :title="state.error" :sub-title="$t('dashboard.error.subtitle')">
        <template #extra>
          <a-button type="primary" @click="refreshData">{{ $t('dashboard.error.retry') }}</a-button>
        </template>
      </a-result>
    </div>

    <!-- Main Content -->
    <div v-else class="dashboard-content">
      <!-- Stats Section -->
      <div class="stats-section">
        <DashboardStats :stats-data="state.statsData" />
      </div>

      <!-- Charts and Alerts Section -->
      <div class="charts-alerts-section">
        <a-row :gutter="[16, 16]" class="equal-height-row">
          <!-- Left Chart Area -->
          <a-col :span="8" class="chart-col">
            <div class="chart-wrapper">
              <!-- 资产状态统计 -->
              <OnlineRateChart :online-rate-data="state.onlineRateData" />
            </div>
          </a-col>

          <!-- Right Alert Information -->
          <a-col :span="16" class="table-col">
            <div class="table-wrapper">
              <AlertInfo :alert-data="state.alertData" />
            </div>
          </a-col>
        </a-row>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { DashboardStats, OnlineRateChart, AlertInfo } from './components';
import { useDashboardData } from './composables';
import { PageHeader } from '@/components';

const { state, fetchDashboardData, refreshData } = useDashboardData();

// Page initialization
onMounted(() => {
  fetchDashboardData();
});
</script>

<style scoped lang="less">
.com-wrap-container {
  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 400px;

    .loading-text {
      margin-top: 16px;
      color: #8c8c8c;
      font-size: 14px;
    }
  }

  .error-container {
    padding: 40px 0;
  }

  .charts-alerts-section {
    margin-top: 16px;

    .equal-height-row {
      display: flex;
      align-items: stretch;
    }

    .chart-col,
    .table-col {
      display: flex;
      flex-direction: column;
    }

    .chart-wrapper,
    .table-wrapper {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    // 确保图表和表格区域高度一致
    .chart-wrapper {
      min-height: 400px; // 设置最小高度
    }

    .table-wrapper {
      min-height: 400px; // 设置最小高度
    }

    // 响应式布局
    @media (max-width: 1200px) {
      .chart-wrapper,
      .table-wrapper {
        min-height: 450px;
      }
    }

    @media (max-width: 768px) {
      .equal-height-row {
        flex-direction: column;
      }

      .chart-col,
      .table-col {
        width: 100%;
      }

      .chart-wrapper,
      .table-wrapper {
        min-height: 400px;
      }
    }
  }
}
</style>
