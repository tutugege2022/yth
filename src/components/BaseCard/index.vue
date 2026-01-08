<template>
  <div class="base-card" :class="cardClass">
    <div class="card-header">
      <div class="card-title">
        <slot name="title">{{ title }}</slot>
      </div>
      <div v-if="$slots.extra" class="card-extra">
        <slot name="extra" />
      </div>
    </div>

    <div class="card-content">
      <div class="card-value">
        <slot name="value">{{ value }}</slot>
      </div>

      <div v-if="$slots.desc" class="card-desc">
        <slot name="desc" />
      </div>
    </div>

    <div v-if="$slots.footer" class="card-footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface BaseCardProps {
  title?: string;
  value?: string | number;
  status?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'small' | 'default' | 'large';
  bordered?: boolean;
  hoverable?: boolean;
}

const props = withDefaults(defineProps<BaseCardProps>(), {
  title: '',
  value: '',
  status: 'default',
  size: 'default',
  bordered: true,
  hoverable: false,
});

// 计算卡片样式类
const cardClass = computed(() => ({
  [`base-card--${props.status}`]: props.status !== 'default',
  [`base-card--${props.size}`]: props.size !== 'default',
  'base-card--bordered': props.bordered,
  'base-card--hoverable': props.hoverable,
}));
</script>

<style scoped lang="less">
.base-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  transition: all 0.3s ease;

  &--bordered {
    border: 1px solid #f0f0f0;
  }

  &--hoverable {
    cursor: pointer;

    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }
  }

  // 尺寸变体
  &--small {
    padding: 16px;

    .card-title {
      font-size: 14px;
    }

    .card-value {
      font-size: 20px;
    }
  }

  &--large {
    padding: 24px;

    .card-title {
      font-size: 16px;
    }

    .card-value {
      font-size: 28px;
    }
  }

  // 状态变体
  &--success {
    border-left: 4px solid #52c41a;
  }

  &--warning {
    border-left: 4px solid #faad14;
  }

  &--danger {
    border-left: 4px solid #ff4d4f;
  }

  &--info {
    border-left: 4px solid #1890ff;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .card-title {
      font-size: 14px;
      font-weight: 500;
      color: #8c8c8c;
    }

    .card-extra {
      color: #8c8c8c;
    }
  }

  .card-content {
    .card-value {
      font-size: 24px;
      font-weight: 600;
      color: #262626;
      line-height: 1.2;
      margin-bottom: 8px;
    }

    .card-desc {
      font-size: 12px;
      color: #8c8c8c;
      line-height: 1.4;
    }
  }

  .card-footer {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #f0f0f0;
  }
}
</style>
