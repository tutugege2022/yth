# AI运维助手组件

## 概述

AI运维助手是一个全局悬浮的智能聊天助手，为用户提供AI驱动的运维支持。该组件包含一个可拖拽的机器人图标和功能完整的聊天窗口。

## 功能特性

### 🎯 核心功能

- **悬浮机器人图标**: 使用Canvas绘制的3D风格机器人图标
- **拖拽支持**: 图标可以自由拖拽到屏幕任意位置
- **聊天窗口**: 完整的聊天界面，支持实时对话
- **流式回复**: 基于Server-Sent Events的实时AI回复
- **停止生成**: 支持随时停止AI回复生成
- **历史记录**: 使用IndexedDB本地存储聊天历史
- **记录管理**: 支持单独删除和批量清空聊天记录
- **位置记忆**: 自动记住图标和窗口位置

### 🎨 界面特性

- **响应式设计**: 适配不同屏幕尺寸
- **现代化UI**: 基于Ant Design Vue的美观界面
- **动画效果**: 悬停动画、脉冲效果、打字动画
- **主题适配**: 支持明暗主题切换

## 组件结构

```
AiAssistant/
├── index.vue              # 主组件，整合图标和聊天窗口
├── AiAssistantIcon.vue    # 机器人图标组件
├── AiChatWindow.vue       # 聊天窗口组件
└── README.md             # 说明文档
```

## 使用方法

### 1. 基本集成

```vue
<template>
  <div>
    <!-- 你的页面内容 -->
    <AiAssistant />
  </div>
</template>

<script setup>
import AiAssistant from '@/components/AiAssistant/index.vue';
</script>
```

### 2. 在Layout中集成

```vue
<!-- src/layout/index.vue -->
<template>
  <a-layout>
    <!-- 其他布局内容 -->
    <AiAssistant />
  </a-layout>
</template>
```

## API接口

### 接口信息

- **地址**: `/sse/ai/generalChat`
- **方法**: GET
- **类型**: Server-Sent Events

### 请求参数

```typescript
interface AiChatRequest {
  message: string; // 用户输入的消息
  userId: string; // 用户ID
  conversationId?: string; // 会话ID（可选）
  ip: string; // 用户IP
  time: string; // 时间戳
}
```

### 响应格式

```
data: {"answer": "AI回复内容"}
```

## 数据存储

### IndexedDB结构

```typescript
interface ChatHistory {
  id: string; // 会话唯一ID
  title: string; // 会话标题
  messages: ChatMessage[]; // 消息列表
  lastMessageTime: number; // 最后消息时间
  userId: string; // 用户ID
  conversationId: string; // 会话ID
}

interface ChatMessage {
  type: 'user' | 'assistant'; // 消息类型
  content: string; // 消息内容
  timestamp: number; // 时间戳
}
```

## 配置选项

### 位置配置

- 图标默认位置：右下角
- 聊天窗口默认位置：图标左侧
- 支持拖拽调整位置
- 自动保存位置到localStorage

### 样式配置

- 图标大小：60x60px
- 聊天窗口大小：400x600px
- 支持自定义主题色

## 事件处理

### 图标事件

- `toggleChat`: 切换聊天窗口显示/隐藏
- `positionChange`: 图标位置改变

### 聊天窗口事件

- `close`: 关闭聊天窗口
- `positionChange`: 窗口位置改变

## 开发说明

### 依赖项

- Vue 3.5.13+
- Ant Design Vue 4.2.6+
- TypeScript 5.8.3+

### 浏览器支持

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### 注意事项

1. 需要支持IndexedDB的现代浏览器
2. 需要支持Server-Sent Events的浏览器
3. 建议在HTTPS环境下使用

## 故障排除

### 常见问题

1. **图标不显示**
   - 检查Canvas支持
   - 确认组件正确导入

2. **聊天功能不工作**
   - 检查API接口配置
   - 确认网络连接
   - 查看浏览器控制台错误

3. **历史记录不保存**
   - 检查IndexedDB支持
   - 确认浏览器存储权限

4. **位置记忆失效**
   - 检查localStorage支持
   - 确认浏览器存储权限

### 调试方法

1. 打开浏览器开发者工具
2. 查看Console面板的错误信息
3. 检查Network面板的API请求
4. 查看Application面板的存储数据

## 更新日志

### v1.4.0 (2024-01-XX)

- 🌐 支持完整的多语言国际化（中文/英文）
- 🌐 所有用户可见文本使用 i18n 管理
- 🌐 欢迎消息、提示信息、对话标题均支持国际化

### v1.3.0 (2024-01-XX)

- ✨ 优化聊天记录标题，使用第一条用户提问作为标题
- ✨ 只有包含用户消息的对话才会保存到历史
- ✨ 从历史加载的聊天在新建对话时只更新不新增
- ✨ 优化历史记录的保存逻辑
- ✨ 停止生成时在聊天区显示提示，替代弹窗提示
- 🎨 新增系统消息类型，用于显示操作状态
- 🎨 代码重构优化，提取公共常量和函数
- 🎨 消除样式重复定义，提升可维护性

### v1.2.0 (2024-01-XX)

- ✨ 支持聊天历史单独删除
- ✨ 支持批量清空聊天记录
- ✨ 删除时显示确认对话框
- ✨ 优化历史记录界面布局

### v1.1.0 (2024-01-XX)

- ✨ 支持停止生成功能
- ✨ 发送按钮动态切换为停止按钮
- ✨ 使用AbortController实现请求中止
- 🐛 优化错误处理逻辑

### v1.0.0 (2024-01-XX)

- ✨ 初始版本发布
- ✨ 支持基础聊天功能
- ✨ 支持历史记录存储
- ✨ 支持拖拽和位置记忆

## 贡献指南

1. Fork项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建Pull Request

## 许可证

MIT License
