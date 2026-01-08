<template>
  <div class="progress-bar-container">
    <div class="progress-bar" :style="{ width: `${percentage}%`, backgroundColor: color }">
      <span class="progress-text">{{ displayValue }}%</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  value: number;
  max?: number;
}

const props = withDefaults(defineProps<Props>(), {
  max: 100,
});

const percentage = computed(() => {
  // 确保value值在合理范围内
  const validValue = Math.min(Math.max(props.value, 0), props.max);
  const calculatedPercentage = Math.round((validValue / props.max) * 100);
  return Math.min(calculatedPercentage, 100); // 确保不超过100%
});

const displayValue = computed(() => {
  // 显示原始值，但确保不超过100%
  const validValue = Math.min(Math.max(props.value, 0), 100);
  return Math.round(validValue); // 四舍五入到整数
});

const color = computed(() => {
  const percent = percentage.value;
  if (percent >= 80) return '#ff4d4f'; // 红色 - 危险
  if (percent >= 60) return '#faad14'; // 黄色 - 警告
  return '#52c41a'; // 绿色 - 正常
});
</script>

<style scoped>
.progress-bar-container {
  width: 100%;
  height: 20px;
  background-color: #f5f5f5;
  border-radius: 10px;
  overflow: hidden;
  position: relative;
}

.progress-bar {
  height: 100%;
  border-radius: 10px;
  transition: all 0.3s ease;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-text {
  color: #ffffff;
  font-size: 12px;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}
</style>
 