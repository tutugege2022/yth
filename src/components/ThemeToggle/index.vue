<template>
  <div class="theme-toggle">
    <a-button
      type="text"
      class="theme-toggle-btn"
      @click="toggleTheme"
      :title="mode === 'dark' ? t('common.light') : t('common.dark')"
      :aria-label="mode === 'dark' ? t('common.light') : t('common.dark')"
    >
      <template #icon>
        <component :is="themeIcon" />
      </template>
      <span class="theme-text">{{ themeText }}</span>
    </a-button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { BulbOutlined, BulbFilled } from '@ant-design/icons-vue';
import { useThemeStore } from '@/store/theme';
import { useI18n } from 'vue-i18n';

const themeStore = useThemeStore();
const mode = computed(() => themeStore.mode);
const { t } = useI18n();

// 主题图标
const themeIcon = computed(() => {
  return mode.value === 'dark' ? BulbOutlined : BulbFilled;
});

// 主题文本
const themeText = computed(() => (mode.value === 'dark' ? t('common.light') : t('common.dark')));

// 切换主题
const toggleTheme = () => {
  themeStore.toggle();
};
</script>

<style scoped lang="less">
.theme-toggle {
  .theme-toggle-btn {
    display: flex;
    align-items: center;
    gap: @spacing-xs;
    color: @dark-text-color;
    border: none;
    background: transparent;
    border-radius: @border-radius-base;
    transition: all @motion-duration-mid @motion-ease-in-out;
    padding: @spacing-xs @spacing-sm;

    &:hover {
      color: @primary-color;
      background: rgba(255, 255, 255, 0.1);
    }

    .theme-text {
      font-size: @font-size-sm;
      font-weight: @font-weight-medium;
    }
  }
}
</style>
