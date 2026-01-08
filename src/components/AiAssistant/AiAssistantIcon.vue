<template>
  <div
    ref="iconRef"
    class="ai-assistant-icon"
    :style="{ left: position.x + 'px', top: position.y + 'px' }"
    @mousedown="startDrag"
    @click="toggleChat"
  >
    <canvas ref="canvasRef" width="60" height="60" class="robot-canvas"></canvas>
    <div class="pulse-ring" :class="{ active: isHovered }"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

interface Position {
  x: number;
  y: number;
}

defineProps<{
  isChatOpen: boolean;
}>();

const emit = defineEmits<{
  toggleChat: [];
  positionChange: [position: Position];
}>();

const iconRef = ref<HTMLElement>();
const canvasRef = ref<HTMLCanvasElement>();
const isHovered = ref(false);
const isDragging = ref(false);
const dragStart = ref({ x: 0, y: 0 });
const position = ref<Position>({ x: window.innerWidth - 100, y: window.innerHeight - 150 });
const hasDragged = ref(false); // 标记是否发生了拖拽

// 绘制「AI 运维助手」图标（中心机器人+雷达环）
const drawRobot = () => {
  const canvas = canvasRef.value;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = 25;

  // 清除画布
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 颜色定义（与示意相近的青绿到蓝色）
  const teal = '#22d3ee'; // 青
  const aqua = '#2dd4bf'; // 青绿
  const blue = '#3b82f6'; // 蓝
  const white = '#ffffff';

  // 背景柔和外发光
  const glowGradient = ctx.createRadialGradient(centerX, centerY, 6, centerX, centerY, radius + 8);
  glowGradient.addColorStop(0, 'rgba(45, 212, 191, 0.25)');
  glowGradient.addColorStop(1, 'rgba(59, 130, 246, 0.05)');
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius + 6, 0, Math.PI * 2);
  ctx.fillStyle = glowGradient;
  ctx.fill();

  // 雷达环（同心圆 + 分段弧）
  const ringColors = [aqua, teal, blue];
  const ringRadii = [radius - 2, radius - 8, radius - 14];
  ctx.lineCap = 'round';
  ringRadii.forEach((r, idx) => {
    ctx.strokeStyle = ringColors[idx];
    ctx.lineWidth = 1.5;
    // 画四段弧，留出缺口形成科技感
    const gap = Math.PI / 10;
    for (let i = 0; i < 4; i++) {
      const start = i * (Math.PI / 2) + gap;
      const end = (i + 1) * (Math.PI / 2) - gap * (i === 1 ? 1.8 : 1); // 上方较大缺口
      ctx.beginPath();
      ctx.arc(centerX, centerY, r, start, end);
      ctx.stroke();
    }
  });

  // 十字分割线（细）
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(centerX - (radius - 10), centerY);
  ctx.lineTo(centerX + (radius - 10), centerY);
  ctx.moveTo(centerX, centerY - (radius - 10));
  ctx.lineTo(centerX, centerY + (radius - 10));
  ctx.stroke();

  // 机器人头部（圆角矩形）
  const headW = 26;
  const headH = 22;
  const headX = centerX - headW / 2;
  const headY = centerY - headH / 2;
  const headR = 6;
  const headGradient = ctx.createLinearGradient(headX, headY, headX + headW, headY + headH);
  headGradient.addColorStop(0, aqua);
  headGradient.addColorStop(1, blue);

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  // 侧边「耳朵」
  ctx.fillStyle = headGradient;
  roundRect(headX - 4, headY + 6, 6, 10, 3);
  ctx.fill();
  roundRect(headX + headW - 2, headY + 6, 6, 10, 3);
  ctx.fill();

  // 头部主体
  roundRect(headX, headY, headW, headH, headR);
  ctx.shadowColor = 'rgba(34, 211, 238, 0.35)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = headGradient;
  ctx.fill();
  ctx.shadowBlur = 0;

  // 眼睛
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.arc(centerX - 6.5, centerY - 2, 2.2, 0, Math.PI * 2);
  ctx.arc(centerX + 6.5, centerY - 2, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // 颈座（下方小底座）
  const baseW = 20;
  const baseH = 5;
  roundRect(centerX - baseW / 2, centerY + headH / 2 - 1, baseW, baseH, 3);
  ctx.fillStyle = 'rgba(59, 130, 246, 0.9)';
  ctx.fill();

  // 天线
  ctx.strokeStyle = blue;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - headW / 4, headY - 2);
  ctx.lineTo(centerX - headW / 4 + 0.5, headY - 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(centerX - headW / 4 + 0.5, headY - 8, 2, 0, Math.PI * 2);
  ctx.fillStyle = aqua;
  ctx.fill();
};

// 开始拖拽
const startDrag = (e: MouseEvent) => {
  if (e.target !== canvasRef.value) return;

  isDragging.value = true;
  hasDragged.value = false; // 每次开始拖拽时重置标志
  dragStart.value = {
    x: e.clientX - position.value.x,
    y: e.clientY - position.value.y,
  };

  document.addEventListener('mousemove', onDrag);
  document.addEventListener('mouseup', stopDrag);
  e.preventDefault();
};

// 拖拽中
const onDrag = (e: MouseEvent) => {
  if (!isDragging.value) return;

  const newX = e.clientX - dragStart.value.x;
  const newY = e.clientY - dragStart.value.y;

  // 限制在屏幕范围内
  const maxX = window.innerWidth - 60;
  const maxY = window.innerHeight - 60;

  position.value = {
    x: Math.max(0, Math.min(newX, maxX)),
    y: Math.max(0, Math.min(newY, maxY)),
  };

  // 标记发生了拖拽
  hasDragged.value = true;

  emit('positionChange', position.value);
};

// 停止拖拽
const stopDrag = () => {
  isDragging.value = false;
  document.removeEventListener('mousemove', onDrag);
  document.removeEventListener('mouseup', stopDrag);

  // 延迟重置拖拽标志，防止 click 事件触发
  setTimeout(() => {
    hasDragged.value = false;
  }, 0);
};

// 切换聊天窗口
const toggleChat = () => {
  // 如果正在拖拽或发生了拖拽，不触发点击事件
  if (!isDragging.value && !hasDragged.value) {
    emit('toggleChat');
  }
};

// 鼠标悬停效果
const handleMouseEnter = () => {
  isHovered.value = true;
};

const handleMouseLeave = () => {
  isHovered.value = false;
};

// 窗口大小改变时调整位置
const handleResize = () => {
  const maxX = window.innerWidth - 60;
  const maxY = window.innerHeight - 60;

  if (position.value.x > maxX) {
    position.value.x = maxX;
  }
  if (position.value.y > maxY) {
    position.value.y = maxY;
  }
};

onMounted(() => {
  drawRobot();
  iconRef.value?.addEventListener('mouseenter', handleMouseEnter);
  iconRef.value?.addEventListener('mouseleave', handleMouseLeave);
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  iconRef.value?.removeEventListener('mouseenter', handleMouseEnter);
  iconRef.value?.removeEventListener('mouseleave', handleMouseLeave);
  window.removeEventListener('resize', handleResize);
  document.removeEventListener('mousemove', onDrag);
  document.removeEventListener('mouseup', stopDrag);
});
</script>

<style scoped lang="less">
.ai-assistant-icon {
  position: fixed;
  width: 60px;
  height: 60px;
  z-index: 1000;
  cursor: pointer;
  user-select: none;
  transition: transform 0.3s ease;

  &:hover {
    transform: scale(1.1);
  }

  .robot-canvas {
    position: relative;
    z-index: 2;
    border-radius: 50%;
    box-shadow: 0 4px 20px rgba(74, 144, 226, 0.3);
    transition: all 0.3s ease;
  }

  .pulse-ring {
    position: absolute;
    top: 0;
    left: 0;
    width: 60px;
    height: 60px;
    border: 2px solid rgba(74, 144, 226, 0.3);
    border-radius: 50%;
    z-index: 1;
    opacity: 0;
    transition: all 0.3s ease;

    &.active {
      opacity: 1;
      animation: pulse 2s infinite;
    }
  }
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}
</style>
