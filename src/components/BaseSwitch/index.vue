<template>
  <a-switch
    :checked="active"
    :loading="loading"
    :disabled="disabled"
    :size="size"
    @change="handleChange"
  >
    <template #checkedChildren>{{ onText }}</template>
    <template #unCheckedChildren>{{ offText }}</template>
  </a-switch>
</template>

<script setup lang="ts">
export interface BaseSwitchProps {
  active: boolean;
  loading?: boolean;
  disabled?: boolean;
  size?: 'small' | 'default';
  onText?: string;
  offText?: string;
}

export interface BaseSwitchEmits {
  (e: 'change', value: boolean): void;
}

withDefaults(defineProps<BaseSwitchProps>(), {
  loading: false,
  disabled: false,
  size: 'default',
  onText: '开启',
  offText: '关闭',
});

const emit = defineEmits<BaseSwitchEmits>();

const handleChange = (checked: boolean) => {
  emit('change', checked);
};
</script>
