import request from '@/api/interceptor';
import urls from '@/api/urls';

// AI对话请求参数接口
export interface AiChatRequest {
  message: string;
  userId: string;
  conversationId?: string;
  ip?: string;
  time?: string;
}

// AI对话响应接口
export interface AiChatResponse {
  code: number;
  message: string;
  data: string;
}

/**
 * AI智能告警处理对话
 * @param params 对话参数
 * @returns Promise<AiChatResponse>
 */
export const aiChat = (params: AiChatRequest): Promise<AiChatResponse> => {
  return request({
    url: urls.aiChat,
    method: 'GET',
    params,
  });
};

/**
 * AI智能告警处理对话（流式响应）
 * @param params 对话参数
 * @param onMessage 消息回调函数
 * @returns Promise<void>
 */
export const aiChatStream = async (
  params: AiChatRequest,
  onMessage: (message: string) => void,
): Promise<void> => {
  try {
    // 发起流式请求到AI聊天接口
    const response = await fetch(
      `${import.meta.env.VITE_API_BASE_URL}${urls.aiChat}?${new URLSearchParams(params as unknown as Record<string, string>)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'text/event-stream', // 设置内容类型为事件流
          'Cache-Control': 'no-cache', // 禁用缓存
          Connection: 'keep-alive', // 保持连接
        },
      },
    );

    // 检查响应状态是否正常
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // 获取响应体的读取器，用于读取流式数据
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No reader available');
    }

    // 创建文本解码器，用于将字节流转换为文本
    const decoder = new TextDecoder();
    let buffer = ''; // 缓冲区，用于存储未完整的数据

    // 持续读取流式数据
    while (true) {
      const { done, value } = await reader.read();

      // 如果流结束，退出循环
      if (done) {
        break;
      }

      // 将接收到的字节数据解码为文本，并添加到缓冲区
      buffer += decoder.decode(value, { stream: true });

      // 按行分割数据，处理完整的行
      const lines = buffer.split('\n');
      // 保留最后一个可能不完整的行到缓冲区
      buffer = lines.pop() || '';

      // 处理每一行数据
      for (const line of lines) {
        // 检查是否是数据行（以'data:'开头）
        if (line.startsWith('data:')) {
          const data = line.slice(5); // 移除'data:'前缀
          try {
            // 尝试解析JSON数据
            const parsed = JSON.parse(data);
            if (parsed && parsed.answer) {
              // 如果解析成功且有文本内容，调用回调函数
              //   console.log('🐻🐻🐻🐻🐻', result.outputs.text);
              //   onMessage(result.outputs.text);
              onMessage(parsed.answer);
            }
          } catch (e) {
            // 如果JSON解析失败，将原始数据作为文本处理
            onMessage(data);
          }
        }
      }
    }
  } catch (error) {
    console.error('AI Chat Stream Error:', error);
    throw error;
  }
};

/**
 * AI通用聊天对话（流式响应）
 * @param params 对话参数
 * @param onMessage 消息回调函数
 * @param onConversationIdUpdate 会话ID更新回调函数
 * @param abortSignal 中止信号
 * @returns Promise<void>
 */
export const aiGeneralChatStream = async (
  params: AiChatRequest,
  onMessage: (message: string) => void,
  onConversationIdUpdate?: (conversationId: string) => void,
  abortSignal?: AbortSignal,
): Promise<void> => {
  try {
    // 发起流式请求到AI通用聊天接口
    const response = await fetch(
      `${import.meta.env.VITE_API_BASE_URL}${urls.aiGeneralChat}?${new URLSearchParams(params as unknown as Record<string, string>)}`,
      {
        method: 'GET',
        headers: {
          Accept: 'text/event-stream',
          'Content-Type': 'application/x-www-form-urlencoded', // 设置内容类型为事件流
          'Cache-Control': 'no-cache', // 禁用缓存
          Connection: 'keep-alive', // 保持连接
        },
        signal: abortSignal, // 添加中止信号支持
      },
    );

    // 检查响应状态是否正常
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // 获取响应体的读取器，用于读取流式数据
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No reader available');
    }

    // 创建文本解码器，用于将字节流转换为文本
    const decoder = new TextDecoder();
    let buffer = ''; // 缓冲区，用于存储未完整的数据

    // 持续读取流式数据
    while (true) {
      const { done, value } = await reader.read();

      // 如果流结束，退出循环
      if (done) {
        break;
      }

      // 将接收到的字节数据解码为文本，并添加到缓冲区
      buffer += decoder.decode(value, { stream: true });

      // 按行分割数据，处理完整的行
      const lines = buffer.split('\n');
      // 保留最后一个可能不完整的行到缓冲区
      buffer = lines.pop() || '';

      // 处理每一行数据
      for (const line of lines) {
        // 检查是否是数据行（以'data:'开头）
        if (line.startsWith('data:')) {
          const data = line.slice(5); // 移除'data:'前缀
          try {
            // 尝试解析JSON数据
            const parsed = JSON.parse(data);

            // 处理会话ID更新
            if (parsed && parsed.conversation_id && onConversationIdUpdate) {
              onConversationIdUpdate(parsed.conversation_id);
            }

            // 处理消息内容
            if (parsed && parsed.data && parsed.data.outputs && parsed.data.outputs.answer) {
              // 如果解析成功且有文本内容，调用回调函数
              onMessage(parsed.data.outputs.answer);
            } else if (parsed && parsed.answer) {
              // 兼容旧格式
              onMessage(parsed.answer);
            }
          } catch (e) {
            // 如果JSON解析失败，将原始数据作为文本处理
            onMessage(data);
          }
        }
      }
    }
  } catch (error) {
    console.error('AI General Chat Stream Error:', error);
    throw error;
  }
};
