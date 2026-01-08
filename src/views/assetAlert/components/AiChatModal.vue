<template>
  <a-modal
    v-model:open="visible"
    :title="t('assetAlert.aiChat.title')"
    :width="800"
    :footer="null"
    :destroy-on-close="true"
    :body-style="{ height: '500px' }"
    @cancel="handleCancel"
  >
    <div class="ai-chat-container">
      <!-- 对话区域 -->
      <div class="chat-messages" ref="messagesRef">
        <div v-for="(message, index) in messages" :key="index" :class="['message', message.type]">
          <div class="message-avatar">
            <a-avatar :size="32">
              <template #icon>
                <RobotOutlined v-if="message.type === 'ai'" />
                <UserOutlined v-else />
              </template>
            </a-avatar>
          </div>
          <div class="message-content">
            <div class="message-text" v-html="formatMessage(message.content)"></div>
            <div class="message-time">{{ formatTime(message.timestamp) }}</div>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="message ai">
          <div class="message-avatar">
            <a-avatar :size="32">
              <template #icon>
                <RobotOutlined />
              </template>
            </a-avatar>
          </div>
          <div class="message-content">
            <div class="message-text">
              <a-spin size="small" />
              <span class="loading-text">{{ t('assetAlert.aiChat.thinking') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="chat-input">
        <a-input-group compact>
          <a-input
            v-model:value="inputMessage"
            :placeholder="t('assetAlert.aiChat.inputPlaceholder')"
            :disabled="loading"
            @keyup.enter="handleSend"
            style="flex: 1"
          />
          <a-button
            type="primary"
            :loading="loading"
            :disabled="!inputMessage.trim()"
            @click="handleSend"
          >
            <template #icon>
              <SendOutlined />
            </template>
            {{ t('assetAlert.aiChat.send') }}
          </a-button>
        </a-input-group>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { message } from 'ant-design-vue';
import { RobotOutlined, UserOutlined, SendOutlined } from '@ant-design/icons-vue';
import { aiChatStream } from '@/api/modules/aiChat';
import type { AlertInfo } from '@/types/api';

const { t } = useI18n();

// Props
interface Props {
  visible: boolean;
  alertInfo: AlertInfo | null;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  'update:visible': [value: boolean];
  close: [];
}>();

// 响应式数据
const messages = ref<
  Array<{
    type: 'user' | 'ai';
    content: string;
    timestamp: Date;
  }>
>([]);

const inputMessage = ref('');
const loading = ref(false);
const messagesRef = ref<HTMLElement>();
const currentUserId = ref<string>(''); // 当前对话的用户ID

// 计算属性
const visible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
});

/**
 * 生成新的用户ID
 * 用于标识当前对话会话，确保同一对话中的所有消息使用相同的用户ID
 */
const generateUserId = () => {
  const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  console.log('🔧 生成新的用户ID:', userId);
  return userId;
};

/**
 * 重置对话
 */
const resetChat = () => {
  messages.value = [];
  inputMessage.value = '';
  loading.value = false;
  currentUserId.value = ''; // 重置用户ID
};

// 监听对话框状态变化，初始化或重置对话
watch(
  [() => props.alertInfo, () => props.visible],
  ([newAlertInfo, visible]) => {
    if (visible && newAlertInfo) {
      initializeChat();
    } else if (!visible) {
      resetChat();
    }
  },
  { immediate: true },
);

/**
 * 初始化对话
 */
const initializeChat = async () => {
  if (!props.alertInfo) return;

  resetChat();

  // 为新对话生成用户ID
  currentUserId.value = generateUserId();

  // 自动发送初始消息给AI（sendMessage函数内部会添加用户消息）
  await sendMessage(props.alertInfo.ruleName);
};

/**
 * 发送消息
 */
const handleSend = async () => {
  const message = inputMessage.value.trim();
  if (!message || loading.value) return;

  inputMessage.value = '';
  await sendMessage(message);
};

/**
 * 发送消息到AI
 */
const sendMessage = async (content: string) => {
  if (!props.alertInfo) return;

  loading.value = true;

  try {
    // 确保有用户ID，如果没有则生成新的（这种情况不应该发生，但为了健壮性）
    if (!currentUserId.value) {
      currentUserId.value = generateUserId();
    }

    console.log('💬 发送消息，使用用户ID:', currentUserId.value);

    let aiResponse = '';

    // 添加用户消息
    messages.value.push({
      type: 'user',
      content,
      timestamp: new Date(),
    });

    // 滚动到底部
    await nextTick();
    scrollToBottom();

    // 调用AI对话接口
    await aiChatStream(
      {
        message: content,
        userId: currentUserId.value, // 使用当前对话的用户ID
        ip: props.alertInfo.ipAddress || '',
        time: props.alertInfo.alarmTime || '',
      },
      (message) => {
        aiResponse += message;
        console.log('🐷🐷🐷🐷🐷aiResponse', aiResponse);
        // 实时更新AI回复
        updateOrAddAiMessage(aiResponse);
        // 实时滚动到底部
        nextTick(() => scrollToBottom());
      },
    );
  } catch (error) {
    console.error('AI Chat Error:', error);
    message.error(t('assetAlert.aiChat.error'));
  } finally {
    loading.value = false;
  }
};

/**
 * 更新或添加AI消息
 */
const updateOrAddAiMessage = (content: string) => {
  const lastMessage = messages.value[messages.value.length - 1];

  if (lastMessage && lastMessage.type === 'ai') {
    lastMessage.content = content;
  } else {
    messages.value.push({
      type: 'ai',
      content,
      timestamp: new Date(),
    });
  }
};

/**
 * 滚动到底部
 */
const scrollToBottom = () => {
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight;
  }
};

/**
 * 格式化消息内容（支持换行）
 */
const formatMessage = (content: string) => {
  return content.replace(/\n/g, '<br>');
};

/**
 * 格式化时间
 */
const formatTime = (timestamp: Date) => {
  return timestamp.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * 处理取消
 */
const handleCancel = () => {
  emit('close');
};
</script>

<style scoped lang="less">
.ai-chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f5f5f5;
  border-radius: 8px;
  margin-bottom: 16px;
  max-height: 400px;
}

.message {
  display: flex;
  margin-bottom: 16px;
  align-items: flex-start;

  &.user {
    flex-direction: row-reverse;

    .message-content {
      margin-right: 12px;
      margin-left: 0;
      background: #1890ff;
      color: white;
    }
  }

  &.ai {
    .message-content {
      margin-left: 12px;
      margin-right: 0;
      background: white;
      color: #333;
    }
  }
}

.message-avatar {
  flex-shrink: 0;
}

.message-content {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.message-text {
  line-height: 1.5;
  word-wrap: break-word;
}

.message-time {
  font-size: 12px;
  opacity: 0.7;
  margin-top: 4px;
}

.loading-text {
  margin-left: 8px;
}

.chat-input {
  padding: 16px 0 0;
  border-top: 1px solid #e8e8e8;
}

:deep(.ant-input-group) {
  display: flex;
}

:deep(.ant-input) {
  border-radius: 6px 0 0 6px;
}

:deep(.ant-btn) {
  border-radius: 0 6px 6px 0;
}
</style>
