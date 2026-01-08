import { MOCK_DATA } from '../data';

// 模拟AI对话响应
export const mockAiChat = (params: any) => {
  const { message } = params;

  // 根据消息内容返回相应的AI回复
  let response = '';

  // 查找匹配的告警类型
  for (const [alertType, responses] of Object.entries(MOCK_DATA.ALERT.AI_RESPONSES)) {
    if (message.includes(alertType) || alertType.includes(message)) {
      response = responses.join('\n');
      break;
    }
  }

  // 如果没有找到匹配的告警类型，返回通用回复
  if (!response) {
    response = `我理解您提到的告警问题"${message}"。作为AI助手，我建议您：\n\n1. 首先确认告警的具体情况和影响范围\n2. 检查相关的系统日志和监控数据\n3. 根据告警级别采取相应的处理措施\n4. 如果问题复杂，建议联系技术支持团队\n\n您需要我帮您进一步分析这个问题吗？`;
  }

  return {
    code: 0,
    message: '操作处理成功',
    data: response,
  };
};

// 模拟AI对话流式响应
export const mockAiChatStream = (params: any, onMessage: (message: string) => void) => {
  const { message, userId } = params;
  console.log(message, userId);

  // 根据消息内容返回相应的AI回复
  let response = '';

  // 查找匹配的告警类型
  for (const [alertType, responses] of Object.entries(MOCK_DATA.ALERT.AI_RESPONSES)) {
    if (message.includes(alertType) || alertType.includes(message)) {
      response = responses.join('\n');
      break;
    }
  }

  // 如果没有找到匹配的告警类型，返回通用回复
  if (!response) {
    response = `我理解您提到的告警问题"${message}"。作为AI助手，我建议您：\n\n1. 首先确认告警的具体情况和影响范围\n2. 检查相关的系统日志和监控数据\n3. 根据告警级别采取相应的处理措施\n4. 如果问题复杂，建议联系技术支持团队\n\n您需要我帮您进一步分析这个问题吗？`;
  }

  // 模拟流式响应
  const words = response.split('');
  let currentIndex = 0;

  const streamInterval = setInterval(() => {
    if (currentIndex < words.length) {
      // 每次发送几个字符，模拟流式效果
      const chunk = words.slice(currentIndex, currentIndex + 3).join('');
      onMessage(chunk);
      currentIndex += 3;
    } else {
      clearInterval(streamInterval);
    }
  }, 50); // 每50ms发送一次
};
