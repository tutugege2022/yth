import { defineStore } from 'pinia';
import { ref, computed, watchEffect } from 'vue';
import { lightTheme, darkTheme } from '@/config/theme';

type ThemeMode = 'light' | 'dark';

export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>((localStorage.getItem('theme') as ThemeMode) || 'light');

  const antdTheme = computed(() => (mode.value === 'dark' ? darkTheme : lightTheme));

  const setMode = (next: ThemeMode) => {
    mode.value = next;
    localStorage.setItem('theme', next);
    applyDomTheme(next);
    dispatchThemeChange(next);
  };

  const toggle = () => setMode(mode.value === 'dark' ? 'light' : 'dark');

  const applyDomTheme = (next: ThemeMode) => {
    const root = document.documentElement;
    if (next === 'dark') {
      root.classList.add('theme-dark');
      root.classList.remove('theme-light');
    } else {
      root.classList.add('theme-light');
      root.classList.remove('theme-dark');
    }
  };

  const dispatchThemeChange = (next: ThemeMode) => {
    const event = new CustomEvent('theme-change', { detail: { theme: next } });
    window.dispatchEvent(event);
  };

  // 初始化时应用一次
  if (typeof window !== 'undefined') {
    applyDomTheme(mode.value);
  }

  // SSR 安全：响应式变更时也确保应用
  watchEffect(() => {
    void antdTheme.value; // 依赖收集
  });

  return {
    mode,
    antdTheme,
    setMode,
    toggle,
  };
});


