import { ref } from 'vue';

interface UseAutoRefreshOptions {
  intervalMs: number;
  enabledByDefault?: boolean;
  onTick: () => void;
}

export function useAutoRefresh(options: UseAutoRefreshOptions) {
  const { intervalMs, enabledByDefault = true, onTick } = options;

  const autoRefreshTimer = ref<number | null>(null);
  const isAutoRefreshEnabled = ref<boolean>(enabledByDefault);

  const stopAutoRefresh = (): void => {
    if (autoRefreshTimer.value) {
      clearInterval(autoRefreshTimer.value);
      autoRefreshTimer.value = null;
    }
  };

  const startAutoRefresh = (): void => {
    if (!isAutoRefreshEnabled.value) return;
    // 先清理旧的
    stopAutoRefresh();
    autoRefreshTimer.value = setInterval(() => {
      onTick();
    }, intervalMs) as unknown as number;
  };

  const toggleAutoRefresh = (): void => {
    isAutoRefreshEnabled.value = !isAutoRefreshEnabled.value;
    if (isAutoRefreshEnabled.value) {
      startAutoRefresh();
    } else {
      stopAutoRefresh();
    }
  };

  return {
    isAutoRefreshEnabled,
    startAutoRefresh,
    stopAutoRefresh,
    toggleAutoRefresh,
  };
}
