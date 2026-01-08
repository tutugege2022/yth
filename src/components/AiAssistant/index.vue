<template>
  <div class="ai-assistant">
    <!-- AI助手图标 -->
    <AiAssistantIcon
      :is-chat-open="isChatOpen"
      :position="iconPosition"
      @toggle-chat="toggleChat"
      @position-change="updateIconPosition"
    />

    <!-- 聊天窗口 -->
    <AiChatWindow
      v-if="isChatOpen"
      :position="chatPosition"
      :is-open="isChatOpen"
      @close="closeChat"
      @position-change="updateChatPosition"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import AiAssistantIcon from './AiAssistantIcon.vue';
import AiChatWindow from './AiChatWindow.vue';

interface Position {
  x: number;
  y: number;
}

const isChatOpen = ref(false);

// 图标位置（右下角）
const iconPosition = ref<Position>({
  x: window.innerWidth - 100,
  y: window.innerHeight - 150,
});

// 聊天窗口位置（图标左侧）
const chatPosition = ref<Position>({
  x: window.innerWidth - 520,
  y: window.innerHeight - 650,
});

// 切换聊天窗口
const toggleChat = () => {
  isChatOpen.value = !isChatOpen.value;
  if (isChatOpen.value) {
    updateChatPosition();
  }
};

// 关闭聊天窗口
const closeChat = () => {
  isChatOpen.value = false;
};

// 更新图标位置
const updateIconPosition = (position: Position) => {
  iconPosition.value = position;
  if (isChatOpen.value) {
    updateChatPosition();
  }
};

// 更新聊天窗口位置（相对于图标位置）
const updateChatPosition = () => {
  chatPosition.value = {
    x: Math.max(20, iconPosition.value.x - 420), // 图标左侧，留出边距
    y: Math.max(20, iconPosition.value.y - 580), // 图标上方，留出边距
  };
};

// 窗口大小改变时调整位置
const handleResize = () => {
  const maxIconX = window.innerWidth - 60;
  const maxIconY = window.innerHeight - 60;

  // 调整图标位置
  if (iconPosition.value.x > maxIconX) {
    iconPosition.value.x = maxIconX;
  }
  if (iconPosition.value.y > maxIconY) {
    iconPosition.value.y = maxIconY;
  }

  // 调整聊天窗口位置
  if (isChatOpen.value) {
    updateChatPosition();
  }
};

// 从本地存储加载位置信息
const loadPositionFromStorage = () => {
  try {
    const savedIconPosition = localStorage.getItem('ai-assistant-icon-position');
    const savedChatPosition = localStorage.getItem('ai-assistant-chat-position');

    if (savedIconPosition) {
      const position = JSON.parse(savedIconPosition);
      iconPosition.value = {
        x: Math.min(position.x, window.innerWidth - 60),
        y: Math.min(position.y, window.innerHeight - 60),
      };
    }

    if (savedChatPosition) {
      const position = JSON.parse(savedChatPosition);
      chatPosition.value = {
        x: Math.min(position.x, window.innerWidth - 420),
        y: Math.min(position.y, window.innerHeight - 600),
      };
    }
  } catch (error) {
    console.error('加载位置信息失败:', error);
  }
};

// 保存位置信息到本地存储
const savePositionToStorage = () => {
  try {
    localStorage.setItem('ai-assistant-icon-position', JSON.stringify(iconPosition.value));
    localStorage.setItem('ai-assistant-chat-position', JSON.stringify(chatPosition.value));
  } catch (error) {
    console.error('保存位置信息失败:', error);
  }
};

onMounted(() => {
  loadPositionFromStorage();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  savePositionToStorage();
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped lang="less">
.ai-assistant {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1000;
  color: var(--color-text);

  // 确保子组件可以接收鼠标事件
  :deep(*) {
    pointer-events: auto;
  }
}
</style>
