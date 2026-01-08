<template>
  <div class="topo-tab-content">
    <!-- 第一行：筛选按钮和总数 -->
    <div class="filter-row">
      <div class="filter-buttons">
        <a-button
          v-for="filter in filterOptions"
          :key="filter.value"
          :type="currentFilter === filter.value ? 'primary' : 'default'"
          :class="{ 'filter-btn': true, active: currentFilter === filter.value }"
          @click="handleFilterChange(filter.value)"
        >
          <span v-if="filter.value === 'online'" class="status-dot online"></span>
          <span v-else-if="filter.value === 'offline'" class="status-dot offline"></span>
          {{ filter.label }}
          <span v-if="filter.value === 'online'" class="filter-count"
            >({{ getOnlineCount() }})</span
          >
          <span v-else-if="filter.value === 'offline'" class="filter-count"
            >({{ getOfflineCount() }})</span
          >
          <span v-else class="filter-count">({{ getTotalCount() }})</span>
        </a-button>
      </div>
      <div class="total-info">
        <span class="total-label">{{ totalLabel }}</span>
        <span class="total-number">{{ filteredData.total }}</span>
      </div>
    </div>

    <!-- 第二行：标题和控制按钮 -->
    <div class="control-row">
      <h3 class="topo-title">{{ title }}</h3>
      <div class="control-buttons">
        <a-button
          v-for="control in controlButtons"
          :key="control.key"
          type="text"
          class="control-btn"
          @click="handleControlClick(control.key)"
        >
          <span class="control-icon">{{ control.icon }}</span>
        </a-button>
      </div>
    </div>

    <!-- 第三行：拓扑图形 -->
    <div class="topo-canvas-container">
      <div class="topo-canvas" ref="canvasRef">
        <TopoCanvas
          ref="topoCanvasRef"
          :data="filteredData"
          :loading="loading"
          :type="type"
          @node-click="handleNodeClick"
          @connection-click="handleConnectionClick"
        />
      </div>
    </div>

    <!-- 第四行：图例说明 -->
    <div class="legend-container">
      <div class="legend-title">{{ t('topo.legend') }}</div>
      <div class="legend-items">
        <div
          v-for="item in legendItems"
          :key="item.key"
          class="legend-item"
          :class="{ 'legend-all': item.key === 'all' }"
        >
          <span class="legend-dot" :style="{ color: item.color }">{{ item.dot }}</span>
          <span class="legend-label">{{ item.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import type { TopoType, FilterStatus } from '../types';
import { useTopoNetwork } from '../composables/useTopoNetwork';
import { LEGEND_ITEMS } from '../constants';
import TopoCanvas from './TopoCanvas.vue';

// Props
interface Props {
  type: TopoType;
  title: string;
  totalLabel: string;
}

const props = defineProps<Props>();

// Emits
defineEmits<{
  refresh: [];
}>();

// 组合式函数
const { t } = useI18n();
const { currentFilter, filteredData, loading, statusStats, changeFilter, changeType } =
  useTopoNetwork();

// 响应式数据
const canvasRef = ref<HTMLElement>();
const topoCanvasRef = ref<InstanceType<typeof TopoCanvas>>();
const isFullscreen = ref(false);

// 筛选选项
const filterOptions = computed(() => [
  { value: 'all' as FilterStatus, label: t('topo.filterAll') },
  { value: 'online' as FilterStatus, label: t('topo.filterOnline') },
  { value: 'offline' as FilterStatus, label: t('topo.filterOffline') },
]);

// 控制按钮
const controlButtons = computed(() => [
  {
    key: 'fullscreen',
    icon: isFullscreen.value ? '⛶' : '⛶',
    title: isFullscreen.value ? t('topo.exitFullscreen') : t('topo.fullscreen'),
  },
]);

// 图例项
const legendItems = computed(() => LEGEND_ITEMS);

// 方法
const handleFilterChange = (filter: FilterStatus) => {
  changeFilter(filter);
};

const handleControlClick = (key: string) => {
  switch (key) {
    case 'zoomIn':
      // 实现放大功能
      if (topoCanvasRef.value) {
        topoCanvasRef.value.zoomIn();
      }
      break;
    case 'zoomOut':
      // 实现缩小功能
      if (topoCanvasRef.value) {
        topoCanvasRef.value.zoomOut();
      }
      break;
    case 'resetZoom':
      // 实现重置缩放功能
      if (topoCanvasRef.value) {
        topoCanvasRef.value.resetZoom();
      }
      break;
    case 'fullscreen':
      // 实现全屏功能
      toggleFullscreen();
      break;
  }
};

const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    // 进入全屏
    if (canvasRef.value?.requestFullscreen) {
      canvasRef.value.requestFullscreen();
      isFullscreen.value = true;
    }
  } else {
    // 退出全屏
    if (document.exitFullscreen) {
      document.exitFullscreen();
      isFullscreen.value = false;
    }
  }
};

const handleNodeClick = (node: any) => {
  console.log('点击节点:', node);
};

const handleConnectionClick = (connection: any) => {
  console.log('点击连接:', connection);
};

// 获取在线数量
const getOnlineCount = () => {
  return statusStats.value.online + statusStats.value.warning;
};

// 获取离线数量
const getOfflineCount = () => {
  return statusStats.value.offline;
};

// 获取总数
const getTotalCount = () => {
  return statusStats.value.total;
};

// 监听类型变化
watch(
  () => props.type,
  (newType) => {
    changeType(newType);
  },
  { immediate: true },
);

// 生命周期
onMounted(() => {
  // 监听全屏状态变化
  document.addEventListener('fullscreenchange', () => {
    const wasFullscreen = isFullscreen.value;
    isFullscreen.value = !!document.fullscreenElement;

    // 如果从全屏状态退出，需要调整画布尺寸
    if (wasFullscreen && !isFullscreen.value) {
      console.log('退出全屏，调整画布尺寸');
      // 延迟调整，确保 DOM 尺寸已经还原
      setTimeout(() => {
        if (topoCanvasRef.value) {
          // 调用画布的尺寸调整方法
          topoCanvasRef.value.resizeCanvas('reset');
        }
      }, 300); // 增加延迟时间，确保DOM完全还原
    }
  });
});
</script>

<style scoped lang="less">
.topo-tab-content {
  padding: 24px;

  .filter-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    .filter-buttons {
      display: flex;
      gap: 8px;

      .filter-btn {
        border-radius: 6px;
        font-weight: 500;
        transition: all 0.2s ease-in-out;

        &.active {
          background: #1677ff;
          border-color: #1677ff;
          color: #fff;
        }

        .status-dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-right: 4px;

          &.online {
            background: #1677ff;
          }

          &.offline {
            background: #8c8c8c;
          }
        }

        .filter-count {
          margin-left: 4px;
          font-size: 12px;
          color: #8c8c8c;
          font-weight: normal;
        }

        // 全部按钮激活时的白色字体
        &.active .filter-count {
          color: #fff;
        }
      }
    }

    .total-info {
      display: flex;
      align-items: center;
      gap: 8px;

      .total-label {
        color: #8c8c8c;
        font-size: 14px;
      }

      .total-number {
        color: #262626;
        font-size: 18px;
        font-weight: 600;
      }
    }
  }

  .control-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    .topo-title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #262626;
    }

    .control-buttons {
      display: flex;
      gap: 8px;

      .control-btn {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease-in-out;
        border: 1px solid #e8e8e8;
        background: #ffffff;

        &:hover {
          background: #f0f0f0;
          border-color: #d9d9d9;
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        &:active {
          transform: translateY(0);
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
        }

        .control-icon {
          font-size: 16px;
          font-weight: 900;
          color: #000000;
          text-shadow: 0 0 1px rgba(0, 0, 0, 0.3);
          line-height: 1;
        }
      }
    }
  }

  .topo-canvas-container {
    min-height: 200px;
    background: #fafafa;
    border-radius: 8px;
    border: 1px solid #f0f0f0;
    overflow: hidden;
    margin-bottom: 16px;
    transition: all 0.3s ease-in-out;

    .topo-canvas {
      width: 100%;
      height: 100%;
      position: relative;
    }

    // 全屏模式下的样式
    &:fullscreen {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 9999;
      background: #000;
      border: none;
      border-radius: 0;
      margin: 0;
      padding: 20px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;

      .topo-canvas {
        width: 100%;
        height: 100%;
        flex: 1;
      }
    }

    // 全屏模式下的样式（兼容性）
    &:-webkit-full-screen {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 9999;
      background: #000;
      border: none;
      border-radius: 0;
      margin: 0;
      padding: 20px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;

      .topo-canvas {
        width: 100%;
        height: 100%;
        flex: 1;
      }
    }

    &:-moz-full-screen {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 9999;
      background: #000;
      border: none;
      border-radius: 0;
      margin: 0;
      padding: 20px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;

      .topo-canvas {
        width: 100%;
        height: 100%;
        flex: 1;
      }
    }
  }

  .legend-container {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px 0;
    border-top: 1px solid #f0f0f0;
    margin-top: 16px;

    .legend-title {
      color: #8c8c8c;
      font-size: 14px;
      font-weight: 500;
    }

    .legend-items {
      display: flex;
      gap: 16px;

      .legend-item {
        display: flex;
        align-items: center;
        gap: 4px;

        .legend-dot {
          font-size: 12px;
        }

        .legend-label {
          color: #262626;
          font-size: 14px;
        }

        .legend-count {
          display: none; // 隐藏数量显示
        }

        &.legend-all {
          .legend-count {
            display: none;
          }
        }
      }
    }
  }
}
</style>
