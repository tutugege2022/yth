<template>
  <div class="ai-assistant-test">
    <a-card title="AI助手测试页面" class="test-card">
      <div class="test-content">
        <h3>AI运维助手功能测试</h3>
        <p>请查看页面右下角的AI助手图标，点击可以打开聊天窗口。</p>

        <div class="test-features">
          <h4>功能特性：</h4>
          <ul>
            <li>✅ 悬浮机器人图标（支持拖拽）</li>
            <li>✅ Canvas绘制的3D机器人图标</li>
            <li>✅ 聊天窗口（输入框、对话记录）</li>
            <li>✅ 流式AI回复</li>
            <li>✅ 新建聊天窗口</li>
            <li>✅ 历史聊天记录（IndexedDB存储）</li>
            <li>✅ 位置记忆功能</li>
          </ul>
        </div>

        <div class="test-instructions">
          <h4>测试步骤：</h4>
          <ol>
            <li>点击右下角的机器人图标打开聊天窗口</li>
            <li>在输入框中输入问题，如："你好，请介绍一下你的功能"</li>
            <li>观察AI的流式回复效果</li>
            <li>尝试拖拽机器人图标到不同位置</li>
            <li>点击"新建聊天"按钮开始新对话</li>
            <li>点击历史记录按钮查看之前的对话</li>
            <li>关闭聊天窗口，重新打开验证位置记忆</li>
          </ol>
        </div>

        <div class="api-info">
          <h4>API接口信息：</h4>
          <p><strong>接口地址：</strong> /sse/ai/generalChat</p>
          <p><strong>请求方式：</strong> GET</p>
          <p><strong>参数：</strong> message, userId, conversationId, ip, time</p>
          <p><strong>响应：</strong> Server-Sent Events 流式数据</p>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';

onMounted(() => {
  console.log('AI助手测试页面已加载');
});
</script>

<style scoped lang="less">
.ai-assistant-test {
  padding: 24px;
  min-height: 100vh;
  background: #f5f5f5;

  .test-card {
    max-width: 800px;
    margin: 0 auto;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

    .test-content {
      h3 {
        color: #1890ff;
        margin-bottom: 16px;
        text-align: center;
      }

      h4 {
        color: #333;
        margin: 24px 0 12px 0;
        border-bottom: 2px solid #f0f0f0;
        padding-bottom: 8px;
      }

      p {
        color: #666;
        line-height: 1.6;
        margin-bottom: 16px;
      }

      .test-features {
        background: #f9f9f9;
        padding: 16px;
        border-radius: 8px;
        margin-bottom: 24px;

        ul {
          margin: 0;
          padding-left: 20px;

          li {
            margin-bottom: 8px;
            color: #333;
          }
        }
      }

      .test-instructions {
        background: #fff7e6;
        padding: 16px;
        border-radius: 8px;
        border-left: 4px solid #faad14;
        margin-bottom: 24px;

        ol {
          margin: 0;
          padding-left: 20px;

          li {
            margin-bottom: 8px;
            color: #333;
            line-height: 1.5;
          }
        }
      }

      .api-info {
        background: #e6f7ff;
        padding: 16px;
        border-radius: 8px;
        border-left: 4px solid #1890ff;

        p {
          margin-bottom: 8px;
          color: #333;

          strong {
            color: #1890ff;
          }
        }
      }
    }
  }
}
</style>
