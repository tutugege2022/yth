<template>
  <div class="system-icon">
    <div class="icon-container" :class="iconClass"></div>
    <span class="system-name">{{ systemName }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

interface Props {
  systemType: 'Windows' | 'Linux' | 'Mac' | 'Other';
}

const props = defineProps<Props>();
const { t } = useI18n();

const iconClass = computed(() => {
  let iconName = 'qingting-';
  switch (props.systemType) {
    case 'Windows':
      iconName = 'windows';
      break;
    case 'Linux':
      iconName = 'linux';
      break;
    case 'Mac':
      iconName = 'mac';
      break;
  }
  return `icon iconfont icon-${iconName}`;
});

const systemName = computed(() => {
  switch (props.systemType) {
    case 'Windows':
      return 'Windows';
    case 'Linux':
      return 'Linux';
    case 'Mac':
      return 'Mac';
    default:
      return t('hostList.search.others');
  }
});
</script>

<style scoped>
.system-icon {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-container {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 500;
}

.icon-other {
  background-color: #8c8c8c;
  color: #ffffff;
}

.system-name {
  font-size: 14px;
  color: #262626;
}
</style>
