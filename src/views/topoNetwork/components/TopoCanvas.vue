<template>
  <div class="topo-canvas-wrapper">
    <div ref="containerRef" class="g6-container" :style="{ minHeight: clientHeight + 'px' }"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, nextTick, onUnmounted } from 'vue';
import { Graph } from '@antv/g6';
import type { TopoData, TopoNode, TopoConnection, DeviceStatus } from '../types';
// 确保iconfont字体已加载
import '@/assets/iconfont/iconfont.css';

// Props
interface Props {
  data: TopoData;
  loading: boolean;
  type?: string; // 添加拓扑图类型
}

const props = defineProps<Props>();

// Emits
defineEmits<{
  'node-click': [node: TopoNode];
  'connection-click': [connection: TopoConnection];
  'zoom-in': [];
  'zoom-out': [];
  'reset-zoom': [];
}>();

// 响应式数据
const containerRef = ref<HTMLDivElement>();
let graph: Graph | null = null;
let timeoutId: number | null = null; // 等待容器用
let renderTimeoutId: number | null = null; // 渲染防抖用
let isUnmounted = false;
let resizeObserver: ResizeObserver | null = null; // 监听容器尺寸变化
let resizeTimeoutId: number | null = null; // 延迟调整画布尺寸用
let clientHeight = ref(440);

// 缩放相关方法
const zoomIn = () => {
  if (graph) {
    const g = graph as any;
    const zoom = g.getZoom ? g.getZoom() : 1;
    const newZoom = Math.min(zoom * 1.2, 5); // 最大缩放 5 倍
    if (g.zoom) {
      g.zoom(newZoom);
      console.log('放大到:', newZoom);
    }
  }
};

const zoomOut = () => {
  if (graph) {
    const g = graph as any;
    const zoom = g.getZoom ? g.getZoom() : 1;
    const newZoom = Math.max(zoom / 1.2, 0.1); // 最小缩放 0.1 倍
    if (g.zoom) {
      g.zoom(newZoom);
      console.log('缩小到:', newZoom);
    }
  }
};

const resetZoom = () => {
  if (graph) {
    const g = graph as any;
    if (g.zoom) {
      g.zoom(1);
    }
    if (g.fitView) {
      g.fitView();
    }
    console.log('重置缩放');
  }
};

// 调整画布尺寸
const resizeCanvas = (type: string) => {
  if (!graph || !containerRef.value) return;

  const container = containerRef.value;
  const width = container.clientWidth;
  const height = type === 'reset' ? clientHeight.value - 2 : container.clientHeight;

  console.log('调整画布尺寸:', width, 'x', height);

  try {
    const g = graph as any;
    if (g && typeof g.resize === 'function') {
      g.resize(width, height);
      console.log('画布尺寸调整完成');

      // 退出全屏后，完全重新初始化图形以确保正确的绘制效果
      if (type === 'reset' && props.data.nodes.length > 0) {
        setTimeout(() => {
          try {
            console.log('退出全屏后重新初始化图形，恢复正确的绘制效果');

            // 销毁现有图形
            if (g && typeof g.destroy === 'function') {
              g.destroy();
            }

            // 重置图形实例
            graph = null;
            isInitialized = false;

            // 重新初始化图形
            setTimeout(() => {
              if (containerRef.value) {
                const initSuccess = initGraph();
                if (initSuccess) {
                  console.log('图形重新初始化完成，绘制效果已恢复');
                } else {
                  console.error('图形重新初始化失败');
                }
              }
            }, 50);
          } catch (e) {
            console.error('重新初始化图形失败:', e);
          }
        }, 100);
      }

      // 退出全屏后，重新适应视图
      if (g.fitView && typeof g.fitView === 'function') {
        setTimeout(() => {
          g.fitView();
          console.log('画布视图适应完成');
        }, 50);
      }
    }
  } catch (error) {
    console.error('调整画布尺寸失败:', error);
  }
};

// 暴露方法给父组件
defineExpose({
  zoomIn,
  zoomOut,
  resetZoom,
  resizeCanvas,
});

// G6 图形配置
const getGraphConfig = () => {
  const container = containerRef.value;
  // 在退出全屏后，使用 clientHeight.value 而不是容器的实际高度
  const width = container?.clientWidth || 800;
  const height = clientHeight.value - 2 || container?.clientHeight || 600;
  console.log('container?.clientHeight :', container?.clientHeight);
  console.log('容器尺寸:', width, 'x', height);

  return {
    container: container!,
    width,
    height,
    // 节点配置 - 使用自定义节点类型来支持iconfont图标
    defaultNode: {
      type: 'rect',
      style: {
        size: 40,
        fill: 'transparent', // 透明背景，不显示外层形状
        stroke: 'transparent', // 透明边框，不显示外层形状
        lineWidth: 0, // 边框宽度设为0
        labelText: '',
        labelBackground: true,
        labelBackgroundFill: '#ffffff',
        labelBackgroundRadius: 4,
        labelFontFamily: 'Arial',
        labelFontSize: 12,
        labelPadding: [2, 6],
      },
    },
    // 边配置
    defaultEdge: {
      style: {
        stroke: '#1677ff',
        lineWidth: 2,
        labelText: '',
        labelBackground: true,
        labelBackgroundFill: '#ffffff',
        labelBackgroundRadius: 4,
        labelFontFamily: 'Arial',
        labelFontSize: 10,
        labelPadding: [2, 4],
      },
    },
    // 布局配置
    layout: {
      type: 'antv-dagre',
      preventOverlap: true,
      nodeSpacing: 30, // 减少节点间距
      linkDistance: 60, // 减少连接线距离
      alpha: 0.3, // 降低布局强度
      alphaDecay: 0.028, // 加快布局收敛
      alphaMin: 0.001, // 最小布局强度
    },
    behaviors: ['drag-element', 'drag-canvas', 'zoom-canvas'],
    // modes: {
    //   default: ['zoom-canvas', 'drag-canvas', 'drag-element'],
    // },
    animate: false,
    autoFit: 'center',
    fitView: true, // 自动适应视图
    fitViewPadding: 20, // 视图边距
  };
};

// 获取节点颜色
const getNodeColor = (status: DeviceStatus): string => {
  switch (status) {
    case 'online':
      return '#1677ff';
    case 'alarm':
      return '#ff4d4f';
    case 'offline':
      return '#8c8c8c';
    default:
      return '#1677ff';
  }
};

// 获取连接线颜色
const getConnectionColor = (status: DeviceStatus): string => {
  switch (status) {
    case 'online':
      return '#1677ff';
    case 'alarm':
      return '#ff4d4f';
    case 'offline':
      return '#8c8c8c';
    default:
      return '#1677ff';
  }
};

// 获取节点图标
const getNodeIcon = (type: string): string => {
  // 根据节点类型和索引返回对应的iconfont unicode
  const iconMap: Record<string, string> = {
    cloud: '\ue693', // 云 icon-ai30
    router: '\ueaa5', // 网络拓扑 icon-erji-wangluotuopu
    port: '\ue76d', // 网络端口 icon-wangluoduankou-network-port-line
    server: '\ue603', // 服务器机柜 icon-jigui-copy
    device: '\ue603', // 服务器机柜 icon-jigui-copy

    pc: '\ueac0', // 电脑 icon-diannao
    camera: '\ueca5', // 摄像头 icon-shexiangtou_shiti
    '4g': '\ue602', // 4G信号 icon-a-4Gxinhao-12
  };

  // 如果找不到对应类型，根据索引返回默认图标
  return iconMap[type] || '\ue603';
};

// 格式化延迟时间或速率
const formatLatency = (latency?: string, type?: string): string => {
  if (!latency) return '';

  // 根据拓扑图类型显示不同的信息
  if (type === 'server') {
    // 服务器拓扑图显示速率（Mbps）
    return `${latency}ms`;
  } else {
    return latency;
  }
};

// 转换并清洗数据为 G6 格式（确保所有边引用的节点都存在）
const transformData = (data: TopoData) => {
  console.log('原始数据:', data);

  const nodeIds = new Set(data.nodes.map((n) => n.id));

  const nodes = data.nodes.map((node) => ({
    id: node.id,
    data: {
      name: node.name,
      type: node.type,
      status: node.status,
    },
    style: {
      x: node.x,
      y: node.y,
      size: 50,
      fill: 'transparent', // 透明背景，只显示图标
      stroke: 'transparent', // 透明边框
      lineWidth: 0, // 边框宽度为0
      // 使用iconfont图标
      iconFontFamily: 'iconfont',
      iconText: getNodeIcon(node.type),
      iconFontSize: 30, // 增大图标尺寸，因为没有了背景
      iconFill: getNodeColor(node.status), // 图标颜色跟随节点状态
      // 标签配置
      labelText: node.name,
      labelBackground: true,
      labelBackgroundFill: '#ffffff',
      labelBackgroundRadius: 4,
      labelFontFamily: 'Arial',
      labelFontSize: 12,
      labelPadding: [2, 6],
      labelOffsetY: 0, // 标签位置在节点下方
    },
  }));

  const invalidEdges = data.connections.filter(
    (conn) => !nodeIds.has(conn.source) || !nodeIds.has(conn.target),
  );
  if (invalidEdges.length > 0) {
    console.warn('发现引用了不存在节点的连接，已过滤：', invalidEdges);
  }

  const edges = data.connections
    .filter((conn) => nodeIds.has(conn.source) && nodeIds.has(conn.target))
    .map((conn) => ({
      id: conn.id,
      source: conn.source,
      target: conn.target,
      data: {
        latency: conn.latency,
        status: conn.status,
      },
      style: {
        stroke: getConnectionColor(conn.status),
        lineWidth: 2,
        lineDash: conn.status === 'alarm' ? [5, 5] : undefined,
        // 标签配置
        labelText: formatLatency(conn.latency, props.type),
        // labelBackground: true,
        // labelBackgroundFill: '#ffffff',
        // labelBackgroundRadius: 4,
        // labelPadding: [2, 4],
        labelFontFamily: 'Arial',
        labelFontSize: 10,
        labelOffsetY: -4,
        labelTextBaseline: 'bottom',
      },
    }));

  const result = { nodes, edges };
  console.log('最终 G6 数据:', result);
  return result;
};

// 初始化图形
const initGraph = () => {
  if (graph) {
    console.log('已存在图实例，跳过初始化');
    return true;
  }
  if (!containerRef.value) {
    console.error('容器元素未找到，停止初始化');
    return false; // 返回 false 表示初始化失败
  }

  console.log('开始初始化 G6 图形...');
  console.log('容器尺寸:', containerRef.value.clientWidth, 'x', containerRef.value.clientHeight);

  const config = getGraphConfig();
  console.log('G6 配置:', config);

  try {
    // 只有在有数据时才渲染，没有数据时只创建实例
    if (props.data.nodes.length > 0) {
      const g6Data = transformData(props.data);
      console.log('转换后的 G6 数据:', g6Data);

      // 创建图形实例时直接在配置中传入数据
      graph = new Graph({
        ...config,
        data: g6Data, // 直接在配置中传入数据
      } as any); // 使用类型断言，因为 G6 确实支持 data 属性
      graph.render();
      // 渲染完成后自动适应视图
      setTimeout(() => {
        if (graph && typeof (graph as any).fitView === 'function') {
          (graph as any).fitView();
          console.log('视图自动适应完成');
        }
      }, 100);
      console.log('G6 图形实例创建成功，数据已渲染');
    } else {
      // 没有数据时只创建实例
      graph = new Graph(config);
      graph.render();
      console.log('G6 图形实例创建成功，暂无数据');
    }

    return true; // 图形实例创建成功即视为初始化成功
  } catch (error) {
    console.error('G6 图形初始化失败:', error);
    return false; // 返回 false 表示初始化失败
  }
};

// 销毁图形
const destroyGraph = () => {
  if (graph) {
    graph.destroy();
    graph = null;
  }
};

let isInitialized = false; // 标记是否已初始化
// 使用更可靠的方式等待容器准备好
const waitForContainer = () => {
  // 如果已经初始化成功，直接返回
  if (isInitialized) {
    return;
  }
  if (containerRef.value) {
    console.log('容器已准备好，开始初始化图形');
    console.log('容器元素:', containerRef.value);
    console.log('容器尺寸:', containerRef.value.clientWidth, 'x', containerRef.value.clientHeight);

    // 不再强依赖容器尺寸，使用默认宽高也初始化，避免死循环
    const initSuccess = initGraph();
    if (initSuccess) {
      console.log('图形初始化成功，停止等待');
      isInitialized = true; // 标记为已初始化
      return; // 初始化成功，停止等待
    } else {
      console.log('图形初始化失败，继续等待...');
      return false; // 返回 false 表示需要继续等待
    }
  } else {
    console.log('容器引用未找到，等待DOM更新...');
    return false; // 返回 false 表示需要继续等待
  }
};

// 监听数据变化（防抖渲染，避免切换页签时图还未ready就渲染导致 Node not found）
watch(
  () => props.data,
  (newData) => {
    console.log('数据发生变化:', newData);

    // 如果数据完全为空，直接清空图形
    if (newData.nodes.length === 0) {
      try {
        if (graph && typeof graph.clear === 'function') {
          graph.clear();
        }
      } catch (e) {
        console.error('清空图形失败:', e);
      }
      return;
    }

    // 防抖重新初始化
    if (renderTimeoutId !== null) {
      clearTimeout(renderTimeoutId);
      renderTimeoutId = null;
    }

    renderTimeoutId = window.setTimeout(() => {
      if (isUnmounted) return;

      console.log('数据加载完成，开始重新初始化图形');

      try {
        // 销毁现有图形
        if (graph) {
          destroyGraph();
        }

        // 重置初始化状态
        isInitialized = false;

        // 重新初始化图形
        const initSuccess = initGraph();
        if (initSuccess) {
          console.log('图形重新初始化完成');
        } else {
          console.error('图形重新初始化失败');
        }
      } catch (e) {
        console.error('重新初始化图形失败:', e);
      }
    }, 100); // 防抖时间
  },
  { deep: true },
);

// 生命周期
onMounted(() => {
  console.log('组件已挂载');

  // 监听容器尺寸变化
  if (containerRef.value && window.ResizeObserver) {
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === containerRef.value) {
          console.log('容器尺寸变化:', entry.contentRect.width, 'x', entry.contentRect.height);
          // 延迟调整画布尺寸，避免频繁调用
          if (resizeTimeoutId !== null) {
            clearTimeout(resizeTimeoutId);
          }
          resizeTimeoutId = window.setTimeout(() => {
            resizeCanvas('resize');
            resizeTimeoutId = null;
          }, 100);
        }
      }
    });
    resizeObserver.observe(containerRef.value);
  }

  // 等待 DOM 更新完成
  nextTick(() => {
    console.log('DOM更新完成，开始检查容器');
    setTimeout(() => {
      waitForContainer();
    }, 1000);
  });
});

onUnmounted(() => {
  console.log('组件即将卸载，销毁图形');
  isUnmounted = true;

  // 清理 ResizeObserver
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }

  if (timeoutId !== null) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }
  if (renderTimeoutId !== null) {
    clearTimeout(renderTimeoutId);
    renderTimeoutId = null;
  }
  if (resizeTimeoutId !== null) {
    clearTimeout(resizeTimeoutId);
    resizeTimeoutId = null;
  }

  destroyGraph();
});
</script>

<style scoped lang="less">
.topo-canvas-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;

  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: 16px;

    .loading-text {
      color: #8c8c8c;
      font-size: 14px;
    }
  }

  .g6-container {
    width: 100%;
    height: 100%;
    min-height: 500px;
    background: #fafafa;
    border-radius: 8px;
    border: 1px solid #f0f0f0;
    position: relative;

    // 确保容器可见
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: #fafafa;
      z-index: -1;
    }
  }
}
</style>
