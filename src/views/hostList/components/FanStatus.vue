<template>
  <div class="fan-status">
    <div class="status-dot" :class="statusClass"></div>
    <span class="status-text">{{ statusText }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

interface Props {
  status: 'normal' | 'warning' | 'critical';
}

const props = defineProps<Props>();
const { t } = useI18n();

const statusClass = computed(() => {
  return `status-${props.status}`;
});

const statusText = computed(() => {
  switch (props.status) {
    case 'normal':
      return t('hostList.status.normal');
    case 'warning':
      return t('hostList.status.warning');
    case 'critical':
      return t('hostList.status.critical');
    default:
      return t('hostList.status.normal');
  }
});
</script>

<style scoped>
.fan-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.status-normal {
  background-color: #52c41a;
}

.status-warning {
  background-color: #faad14;
}

.status-critical {
  background-color: #ff4d4f;
}

.status-text {
  font-size: 14px;
  color: #262626;
}
</style>
