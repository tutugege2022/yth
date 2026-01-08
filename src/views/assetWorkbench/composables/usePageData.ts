import { ref, computed } from 'vue';
import {
  getAssetWorkbenchTotal,
  getAssetWorkbenchOs,
  getAssetWorkbenchStatus,
  getAssetWorkbenchAlert,
  getAssetWorkbenchType,
} from '@/api/modules/assets';
import type {
  AssetWorkbenchTotal,
  AssetWorkbenchOs,
  AssetWorkbenchAlert,
  AssetWorkbenchType,
  AssetWorkbenchStatus,
} from '../types';

export function useAssetWorkbenchData() {
  const total = ref<AssetWorkbenchTotal>();
  const os = ref<AssetWorkbenchOs>();
  const status = ref<AssetWorkbenchStatus>();
  const alert = ref<AssetWorkbenchAlert>();
  const type = ref<AssetWorkbenchType>();

  // 计算在线设备数和在线率
  const online = computed(() => {
    if (!status.value) return undefined;
    const onlineRate =
      status.value.total > 0
        ? Math.round((status.value.online / status.value.total) * 100 * 100) / 100
        : 0;
    return {
      online: status.value.online,
      rate: onlineRate,
    };
  });

  const fetchData = async () => {
    const [totalRes, osRes, statusRes, alertRes, typeRes] = await Promise.allSettled([
      getAssetWorkbenchTotal(),
      getAssetWorkbenchOs(),
      getAssetWorkbenchStatus(),
      getAssetWorkbenchAlert(),
      getAssetWorkbenchType(),
    ]);
    total.value = totalRes.status === 'fulfilled' ? totalRes.value.data : undefined;
    os.value = osRes.status === 'fulfilled' ? osRes.value.data : undefined;
    status.value = statusRes.status === 'fulfilled' ? statusRes.value.data : undefined;
    alert.value = alertRes.status === 'fulfilled' ? alertRes.value.data : undefined;
    type.value = typeRes.status === 'fulfilled' ? typeRes.value.data : undefined;
  };

  return { total, os, online, alert, type, status, fetchData };
}
