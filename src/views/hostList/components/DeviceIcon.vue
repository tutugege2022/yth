<template>
  <div class="device-info">
    <div class="device-icon icon iconfont icon-fuwuqi1"></div>
    <div class="device-details">
      <div class="device-name">{{ name }}</div>
      <div class="device-ip">{{ ip }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  name: string;
  ip: string;
  status?: 'normal' | 'warning' | 'critical';
}

withDefaults(defineProps<Props>(), {
  status: 'normal',
});
</script>

<style scoped>
.device-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.device-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.icon-normal {
  background-color: #1677ff;
  color: #ffffff;
}

.icon-warning {
  background-color: #faad14;
  color: #ffffff;
}

.icon-critical {
  background-color: #ff4d4f;
  color: #ffffff;
}

.device-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.device-name {
  font-size: 14px;
  font-weight: 500;
  color: #262626;
}

.device-ip {
  font-size: 12px;
  color: #8c8c8c;
}
</style>
