<template>
  <div class="alert-stat-card" :class="cardClass">
    <div class="card-header">
      <div class="icon-container" :class="iconClass">
        <component :is="iconComponent" />
      </div>
      <div class="stat-info">
        <div class="stat-title">{{ title }}</div>
        <div class="stat-count">{{ formattedCount }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  BellOutlined,
  ExclamationCircleOutlined,
  WarningOutlined,
  // ArrowUpOutlined,
  // ArrowDownOutlined,
} from '@ant-design/icons-vue';
import type { AlertStatCardProps } from '../types';
import { getAlertTypeColor } from '../constants';

// Props with validation
const props = withDefaults(defineProps<AlertStatCardProps>(), {
  count: 0,
  change: 0,
});

const { t } = useI18n();

// Computed properties for performance optimization
const cardClass = computed(() => `card-${props.type}`);

const iconClass = computed(() => `icon-${props.type}`);

const title = computed(() => {
  const titleMap = {
    general: t('assetAlert.stats.generalAlerts'),
    critical: t('assetAlert.stats.criticalAlerts'),
    important: t('assetAlert.stats.importantAlerts'),
  } as const;

  return titleMap[props.type] || '';
});

const iconComponent = computed(() => {
  const iconMap = {
    general: BellOutlined,
    critical: ExclamationCircleOutlined,
    important: WarningOutlined,
  } as const;

  return iconMap[props.type] || BellOutlined;
});

const formattedCount = computed(() => {
  return props.count.toLocaleString();
});

// Color configuration
const colorConfig = computed(() => getAlertTypeColor(props.type));
</script>

<style scoped>
.alert-stat-card {
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  background: #ffffff;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.alert-stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon-container {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.icon-general {
  background-color: v-bind('colorConfig.background');
  color: v-bind('colorConfig.color');
  border: 2px solid v-bind('colorConfig.border');
}

.icon-important {
  background-color: v-bind('colorConfig.background');
  color: v-bind('colorConfig.color');
  border: 2px solid v-bind('colorConfig.border');
}

.icon-critical {
  background-color: v-bind('colorConfig.background');
  color: v-bind('colorConfig.color');
  border: 2px solid v-bind('colorConfig.border');
}

.stat-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-title {
  font-size: 14px;
  font-weight: 500;
  color: #262626;
}

.stat-count {
  font-size: 24px;
  font-weight: 600;
  color: #262626;
  line-height: 1.2;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
}

.stat-change.increase {
  color: #52c41a;
}

.stat-change.decrease {
  color: #ff4d4f;
}

/* Responsive design */
@media (max-width: 768px) {
  .alert-stat-card {
    padding: 16px;
  }

  .card-header {
    gap: 12px;
  }

  .icon-container {
    width: 40px;
    height: 40px;
    font-size: 16px;
  }

  .stat-count {
    font-size: 20px;
  }

  .stat-title {
    font-size: 12px;
  }
}
</style>
