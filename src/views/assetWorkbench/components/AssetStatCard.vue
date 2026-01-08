<template>
  <div class="asset-stat-card" :class="statusClass">
    <div class="card-title">
      <slot name="title">{{ title }}</slot>
    </div>
    <div class="card-value">
      <slot name="value">{{ value }}</slot>
    </div>
    <div class="card-desc">
      <slot name="desc">{{ desc }}</slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  title?: string;
  value?: string | number;
  desc?: string;
  status?: 'default' | 'warn' | 'success' | 'danger';
}>();

const statusClass = computed(() => (props.status ? `asset-stat-card--${props.status}` : ''));
</script>

<style scoped lang="less">
.asset-stat-card {
  background: #fff;
  border-radius: @border-radius-lg;
  box-shadow: @box-shadow-light;
  padding: @spacing-xl @spacing-lg @spacing-md;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  transition: all @motion-duration-mid @motion-ease-in-out;
  border: 1px solid @border-color-split;

  &:hover {
    box-shadow: @box-shadow-base;
    transform: translateY(-2px);
  }

  &--warn .card-value {
    color: @warning-color;
  }

  &--success .card-value {
    color: @success-color;
  }

  &--danger .card-value {
    color: @error-color;
  }
}

.card-title {
  font-size: @font-size-lg;
  color: @text-color-secondary;
  margin-bottom: @spacing-sm;
  font-weight: @font-weight-bold;
}

.card-value {
  font-size: 26px;
  font-weight: @font-weight-bold;
  color: @text-color;
  margin-bottom: @spacing-xs;
  line-height: 1.2;
}

.card-desc {
  font-size: @font-size-sm;
  color: @text-color-secondary;
  line-height: @line-height-base;
}
</style>
