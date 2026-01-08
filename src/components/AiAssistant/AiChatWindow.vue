<template>
  <div class="ai-chat-window" :style="{ left: position.x + 'px', top: position.y + 'px' }">
    <!-- 聊天窗口头部 -->
    <div class="chat-header">
      <div class="header-left">
        <div class="robot-avatar">
          <div class="avatar-icon">🤖</div>
        </div>
        <div class="header-info">
          <div class="assistant-name">{{ t('aiAssistant.title') }}</div>
          <div class="status-text">
            {{ isTyping ? t('aiAssistant.typing') : t('aiAssistant.online') }}
          </div>
        </div>
      </div>
      <div class="header-right">
        <a-button type="text" size="small" @click="showHistory" class="history-btn">
          <HistoryOutlined />
        </a-button>
        <a-button type="text" size="small" @click="newChat" class="new-chat-btn">
          <PlusOutlined />
        </a-button>
        <a-button type="text" size="small" @click="closeChat" class="close-btn">
          <CloseOutlined />
        </a-button>
      </div>
    </div>

    <!-- 聊天消息区域 -->
    <div class="chat-messages" ref="messagesRef">
      <div
        v-for="(message, index) in messages"
        :key="index"
        class="message-item"
        :class="{
          'user-message': message.type === 'user',
          'assistant-message': message.type === 'assistant',
          'system-message': message.type === 'system',
        }"
      >
        <div class="message-avatar" v-if="message.type === 'assistant'">
          <div class="avatar-icon">🤖</div>
        </div>
        <div class="message-content">
          <div class="message-text" v-html="formatMessage(message.content)"></div>
          <div class="message-time" v-if="message.type !== 'system'">
            {{ formatTime(message.timestamp) }}
          </div>
        </div>
        <div class="message-avatar" v-if="message.type === 'user'">
          <div class="avatar-icon">👤</div>
        </div>
      </div>

      <!-- 输入中提示 -->
      <div v-if="isTyping" class="typing-indicator">
        <div class="message-avatar">
          <div class="avatar-icon">🤖</div>
        </div>
        <div class="typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="chat-input">
      <div class="input-wrapper">
        <a-textarea
          v-model:value="inputMessage"
          :placeholder="t('aiAssistant.placeholder')"
          :auto-size="{ minRows: 1, maxRows: 4 }"
          @keydown="handleKeyDown"
          :disabled="isTyping"
          class="message-input"
        />
        <a-button
          type="primary"
          @click="isTyping ? stopMessage() : sendMessage()"
          :disabled="!isTyping && !inputMessage.trim()"
          :class="['send-btn', { 'stop-btn': isTyping }]"
        >
          <StopOutlined v-if="isTyping" />
          <SendOutlined v-else />
        </a-button>
      </div>
    </div>

    <!-- 历史记录抽屉 -->
    <a-drawer v-model:open="historyVisible" placement="right" :width="400" class="history-drawer">
      <template #title>
        <div class="drawer-title">
          <span>{{ t('aiAssistant.history.title') }}</span>
          <div class="drawer-actions" v-if="chatHistory.length > 0">
            <a-button type="text" danger size="small" @click="handleBatchDelete">
              <DeleteOutlined />
              {{ t('aiAssistant.history.clearAll') }}
            </a-button>
          </div>
        </div>
      </template>
      <div class="history-list">
        <div v-if="chatHistory.length === 0" class="empty-history">
          {{ t('aiAssistant.history.empty') }}
        </div>
        <div v-for="(chat, index) in chatHistory" :key="index" class="history-item">
          <div class="history-content" @click="loadChatHistory(chat)">
            <div class="history-title">{{ chat.title || t('aiAssistant.history.newChat') }}</div>
            <div class="history-time">{{ formatTime(chat.lastMessageTime) }}</div>
            <div class="history-preview">{{ getLastMessage(chat) }}</div>
          </div>
          <div class="history-actions">
            <a-button type="text" danger size="small" @click.stop="handleDeleteHistory(chat.id)">
              <DeleteOutlined />
            </a-button>
          </div>
        </div>
      </div>
    </a-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted } from 'vue';
import { message, Modal } from 'ant-design-vue';
import { useI18n } from 'vue-i18n';
import {
  CloseOutlined,
  SendOutlined,
  HistoryOutlined,
  PlusOutlined,
  StopOutlined,
  DeleteOutlined,
} from '@ant-design/icons-vue';
import { aiGeneralChatStream, type AiChatRequest } from '@/api/modules/aiChat';
import { useChatStorage } from '@/composables/useChatStorage';

interface ChatMessage {
  type: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

interface ChatHistory {
  id: string;
  title: string;
  messages: ChatMessage[];
  lastMessageTime: number;
  userId: string;
  conversationId: string;
}

interface Position {
  x: number;
  y: number;
}

defineProps<{
  position: Position;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  close: [];
  positionChange: [position: Position];
}>();

const messagesRef = ref<HTMLElement>();
const inputMessage = ref('');
const isTyping = ref(false);
const historyVisible = ref(false);
const messages = ref<ChatMessage[]>([]);

// 当前会话信息
const currentUserId = ref(`user_${Date.now()}`);
const currentConversationId = ref();

// 标记当前对话是否是从历史记录加载的
const isLoadedFromHistory = ref(false);

// 中止控制器
const abortController = ref<AbortController | null>(null);

const {
  chatHistories: chatHistory,
  saveChatHistory,
  loadChatHistories,
  deleteChatHistory,
  clearAllChatHistory,
} = useChatStorage();

// 多语言
const { t } = useI18n();

// 获取欢迎消息
const getWelcomeMessage = (): ChatMessage => ({
  type: 'assistant',
  content: t('aiAssistant.welcome'),
  timestamp: Date.now(),
});

// 格式化消息内容（支持换行）
const formatMessage = (content: string) => {
  return content.replace(/\n/g, '<br>');
};

// 格式化时间
const formatTime = (timestamp: number) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

// 获取最后一条消息
const getLastMessage = (chat: ChatHistory) => {
  const lastMessage = chat.messages[chat.messages.length - 1];
  return lastMessage
    ? lastMessage.content.substring(0, 50) + '...'
    : t('aiAssistant.history.noMessage');
};

// 获取第一条用户消息（作为标题）
const getFirstUserMessage = (messagesList: ChatMessage[]) => {
  const firstUserMessage = messagesList.find((msg) => msg.type === 'user');
  return firstUserMessage ? firstUserMessage.content : '';
};

// 检查是否有用户消息
const hasUserMessage = (messagesList: ChatMessage[]) => {
  return messagesList.some((msg) => msg.type === 'user');
};

// 重置到欢迎消息
const resetToWelcomeMessage = () => {
  messages.value = [getWelcomeMessage()];
  currentConversationId.value = undefined;
};

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick();
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight;
  }
};

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim() || isTyping.value) return;

  // 如果是从历史记录加载的，发送第一条消息后清除标志
  if (isLoadedFromHistory.value) {
    isLoadedFromHistory.value = false;
  }

  const userMessage: ChatMessage = {
    type: 'user',
    content: inputMessage.value.trim(),
    timestamp: Date.now(),
  };

  messages.value.push(userMessage);
  const currentInput = inputMessage.value.trim();
  inputMessage.value = '';

  await scrollToBottom();

  // 开始AI回复
  isTyping.value = true;
  await scrollToBottom();

  // 创建中止控制器
  abortController.value = new AbortController();

  try {
    let assistantResponse = '';
    const assistantMessage: ChatMessage = {
      type: 'assistant',
      content: '',
      timestamp: Date.now(),
    };
    messages.value.push(assistantMessage);

    const chatParams: AiChatRequest = {
      message: currentInput,
      userId: currentUserId.value,
    };
    if (currentConversationId.value) {
      chatParams.conversationId = currentConversationId.value;
    }
    await aiGeneralChatStream(
      chatParams,
      (chunk: string) => {
        assistantResponse += chunk;
        assistantMessage.content = assistantResponse;
        scrollToBottom();
      },
      (conversationId: string) => {
        // 更新会话ID
        currentConversationId.value = conversationId;
      },
      abortController.value.signal,
    );

    // 保存聊天记录
    await saveCurrentChat();
  } catch (error) {
    // 如果是中止错误，添加系统消息提示
    if (error instanceof Error && error.name === 'AbortError') {
      console.log('请求已中止');
      // 在最后一条助手消息后添加系统提示
      const lastMessage = messages.value[messages.value.length - 1];
      if (lastMessage && lastMessage.type === 'assistant') {
        messages.value.push({
          type: 'system',
          content: t('aiAssistant.messages.stopped'),
          timestamp: Date.now(),
        });
        await scrollToBottom();
      }
      return;
    }

    console.error('AI回复失败:', error);
    message.error(t('aiAssistant.messages.responseFailed'));

    // 移除失败的消息
    const lastMessage = messages.value[messages.value.length - 1];
    if (lastMessage && lastMessage.type === 'assistant' && !lastMessage.content) {
      messages.value.pop();
    }
  } finally {
    isTyping.value = false;
    abortController.value = null;
  }
};

// 停止消息
const stopMessage = () => {
  if (abortController.value) {
    abortController.value.abort();
  }
};

// 保存当前聊天
const saveCurrentChat = async () => {
  // 如果没有消息或者没有用户消息，不保存
  if (messages.value.length === 0 || !hasUserMessage(messages.value)) {
    return;
  }

  // 确保有有效的会话ID
  const conversationId = currentConversationId.value || `conv_${Date.now()}`;

  // 获取第一条用户消息作为标题（截取前20个字符）
  const firstUserMessage = getFirstUserMessage(messages.value);
  const title = firstUserMessage.substring(0, 20);

  const chatData: ChatHistory = {
    id: conversationId,
    title,
    // 过滤掉系统消息，只保存用户和助手消息
    messages: messages.value.filter((msg) => msg.type !== 'system'),
    lastMessageTime: Date.now(),
    userId: currentUserId.value,
    conversationId,
  };

  // saveChatHistory 内部已经包含了刷新列表的逻辑
  await saveChatHistory(chatData);
};

// 新建聊天
const newChat = async () => {
  // 如果是新建对话（不是从历史记录加载的），并且有消息，则保存当前聊天
  if (!isLoadedFromHistory.value && messages.value.length > 0) {
    await saveCurrentChat();
  }

  // 重置所有状态
  messages.value = [];
  currentUserId.value = `user_${Date.now()}`;
  currentConversationId.value = undefined; // 重置为 undefined，让服务器分配新的 ID
  isLoadedFromHistory.value = false; // 重置标志
};

// 显示历史记录
const showHistory = async () => {
  // chatHistories 是响应式的，会自动更新
  historyVisible.value = true;
};

// 加载聊天历史
const loadChatHistory = async (chat: ChatHistory) => {
  messages.value = [...chat.messages];
  currentUserId.value = chat.userId;
  currentConversationId.value = chat.conversationId;
  isLoadedFromHistory.value = true; // 标记为从历史记录加载
  historyVisible.value = false;

  await scrollToBottom();
};

// 关闭聊天窗口
const closeChat = () => {
  emit('close');
};

// 处理键盘事件
const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
};

// 删除单条历史记录
const handleDeleteHistory = (id: string) => {
  Modal.confirm({
    title: t('aiAssistant.messages.deleteConfirmTitle'),
    content: t('aiAssistant.messages.deleteConfirm'),
    okText: t('common.confirm'),
    cancelText: t('common.cancel'),
    okType: 'danger',
    onOk: async () => {
      try {
        await deleteChatHistory(id);
        message.success(t('aiAssistant.messages.deleteSuccess'));

        // 如果删除的是当前正在查看的聊天记录，清空当前消息
        if (currentConversationId.value === id) {
          resetToWelcomeMessage();
        }
      } catch (error) {
        console.error('删除失败:', error);
        message.error(t('aiAssistant.messages.deleteFailed'));
      }
    },
  });
};

// 批量删除（清空全部）
const handleBatchDelete = () => {
  Modal.confirm({
    title: t('aiAssistant.messages.clearConfirmTitle'),
    content: t('aiAssistant.messages.clearConfirm'),
    okText: t('common.confirm'),
    cancelText: t('common.cancel'),
    okType: 'danger',
    onOk: async () => {
      try {
        await clearAllChatHistory();
        message.success(t('aiAssistant.messages.clearSuccess'));
        resetToWelcomeMessage();
        await loadChatHistories();
      } catch (error) {
        console.error('清空失败:', error);
        message.error(t('aiAssistant.messages.clearFailed'));
      }
    },
  });
};

onMounted(async () => {
  // 添加欢迎消息
  messages.value.push(getWelcomeMessage());

  // 加载历史记录
  await loadChatHistories();
});
</script>

<style scoped lang="less">
.ai-chat-window {
  position: fixed;
  width: 400px;
  height: 600px;
  background: var(--content-surface-bg);
  color: var(--color-text);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  z-index: 1001;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.06);

  .chat-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px;
    background: var(--window-header-bg);
    color: white;

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;

      .robot-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;

        .avatar-icon {
          font-size: 20px;
        }
      }

      .header-info {
        .assistant-name {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 2px;
        }

        .status-text {
          font-size: 12px;
          opacity: 0.8;
        }
      }
    }

    .header-right {
      display: flex;
      gap: 4px;

      .ant-btn {
        color: white;
        border: none;
        background: rgba(255, 255, 255, 0.1);

        &:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      }
    }
  }

  .chat-messages {
    flex: 1;
    padding: 16px;
    overflow-y: auto;
    background: #fafafa;

    // 公共头像样式
    .message-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #f0f0f0;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      .avatar-icon {
        font-size: 16px;
      }
    }

    .message-item {
      display: flex;
      margin-bottom: 16px;
      gap: 8px;

      &.user-message {
        flex-direction: row-reverse;

        .message-content {
          background: #1890ff;
          color: white;
          border-radius: 18px 18px 4px 18px;
        }
      }

      &.assistant-message {
        .message-content {
          background: white;
          color: #333;
          border-radius: 18px 18px 18px 4px;
          border: 1px solid #e8e8e8;
        }
      }

      &.system-message {
        justify-content: center;
        margin-bottom: 8px;

        .message-content {
          background: transparent;
          padding: 4px 12px;
          border-radius: 12px;
          max-width: 100%;

          .message-text {
            color: #999;
            font-size: 12px;
            text-align: center;
          }
        }
      }

      .message-content {
        max-width: 70%;
        padding: 12px 16px;
        word-wrap: break-word;

        .message-text {
          line-height: 1.5;
          margin-bottom: 4px;
        }

        .message-time {
          font-size: 11px;
          opacity: 0.6;
        }
      }
    }

    .typing-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;

      .typing-dots {
        display: flex;
        gap: 4px;
        padding: 12px 16px;
        background: white;
        border-radius: 18px;
        border: 1px solid #e8e8e8;

        span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #999;
          animation: typing 1.4s infinite ease-in-out;

          &:nth-child(1) {
            animation-delay: -0.32s;
          }

          &:nth-child(2) {
            animation-delay: -0.16s;
          }
        }
      }
    }
  }

  .chat-input {
    padding: 16px;
    background: white;
    border-top: 1px solid #e8e8e8;

    .input-wrapper {
      display: flex;
      gap: 8px;
      align-items: center;

      .message-input {
        flex: 1;
        // 统一 TextArea 外观到圆角，并确保与按钮等高
        :deep(.ant-input-textarea) {
          border-radius: 20px;
          border: 1px solid #d9d9d9;
          transition:
            box-shadow 0.2s,
            border-color 0.2s;
        }

        // 设置最小高度与发送按钮一致，避免上下不对齐
        :deep(textarea.ant-input) {
          min-height: 40px;
          padding: 8px 12px;
          line-height: 22px;
        }

        // 焦点态样式
        :deep(.ant-input-textarea:focus-within),
        :deep(.ant-input:focus) {
          border-color: #1890ff;
          box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
        }
      }

      .send-btn {
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        align-self: center;

        &.stop-btn {
          background-color: #ff4d4f !important;
          border-color: #ff4d4f !important;

          &:hover,
          &:focus {
            background-color: #ff7875 !important;
            border-color: #ff7875 !important;
          }

          &:active {
            background-color: #cf1322 !important;
            border-color: #cf1322 !important;
          }
        }
      }
    }
  }
}

.history-drawer {
  :deep(.ant-drawer-header) {
    .drawer-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;

      .drawer-actions {
        .ant-btn {
          color: #ff4d4f;

          &:hover {
            color: #ff7875;
          }
        }
      }
    }
  }

  .history-list {
    .empty-history {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 200px;
      color: #999;
      font-size: 14px;
    }

    .history-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0;
      border-bottom: 1px solid #f0f0f0;
      transition: background-color 0.2s;

      .history-content {
        flex: 1;
        padding: 16px;
        cursor: pointer;

        &:hover {
          background-color: #f5f5f5;
        }
      }

      .history-actions {
        padding-right: 8px;

        .ant-btn {
          color: #999;

          &:hover {
            color: #ff4d4f;
          }
        }
      }

      .history-title {
        font-weight: 600;
        margin-bottom: 4px;
        color: #333;
      }

      .history-time {
        font-size: 12px;
        color: #999;
        margin-bottom: 8px;
      }

      .history-preview {
        font-size: 14px;
        color: #666;
        line-height: 1.4;
      }
    }
  }
}

@keyframes typing {
  0%,
  80%,
  100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
