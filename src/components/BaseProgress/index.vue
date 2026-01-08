<template>
  <div class="base-progress">
    <a-progress
      :percent="value"
      :size="size"
      :stroke-color="strokeColor"
      :trail-color="trailColor"
      :show-info="showInfo"
      :format="format"
      :status="status"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface BaseProgressProps {
  value: number;
  size?: 'default' | 'small';
  showInfo?: boolean;
  status?: 'success' | 'exception' | 'normal' | 'active';
  format?: (percent?: number) => string;
}

const props = withDefaults(defineProps<BaseProgressProps>(), {
  size: 'default',
  showInfo: true,
  status: 'normal',
});

// 根据数值计算颜色
const strokeColor = computed(() => {
  const value = props.value;
  if (value >= 80) return '#ff4d4f'; // 红色 - 危险
  if (value >= 60) return '#faad14'; // 黄色 - 警告
  return '#52c41a'; // 绿色 - 正常
});

// 默认格式化函数
const format = computed(() => {
  if (props.format) return props.format;
  return (percent?: number) => `${percent?.toFixed(1)}%`;
});

// 根据数值计算状态
const status = computed(() => {
  if (props.status !== 'normal') return props.status;
  const value = props.value;
  if (value >= 90) return 'exception';
  if (value >= 80) return 'exception';
  return 'normal';
});

const trailColor = '#f5f5f5';
</script>

<style scoped lang="less">
.base-progress {
  width: 100%;
}
</style>
