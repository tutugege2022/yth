# 主题样式使用指南

## 概述

本项目基于 Ant Design Vue 蓝色主题，提供了一套完整的主题样式系统，包括色彩、布局、组件样式等。

## 文件结构

```
src/styles/
├── index.less          # 样式入口文件
├── theme.less          # 主题变量和样式定义
└── README.md           # 使用指南
```

## 主题配置

### 1. 色彩系统

#### 主色调

- `@primary-color`: #1677ff (主蓝色)
- `@primary-color-hover`: #4096ff (悬停色)
- `@primary-color-active`: #0958d9 (激活色)

#### 功能色彩

- `@success-color`: #52c41a (成功色)
- `@warning-color`: #faad14 (警告色)
- `@error-color`: #ff4d4f (错误色)
- `@info-color`: #1677ff (信息色)

#### 中性色

- `@text-color`: #262626 (主文本色)
- `@text-color-secondary`: #8c8c8c (次要文本色)
- `@text-color-disabled`: #bfbfbf (禁用文本色)

### 2. 间距系统

- `@spacing-xs`: 4px
- `@spacing-sm`: 8px
- `@spacing-md`: 12px
- `@spacing-lg`: 16px
- `@spacing-xl`: 24px
- `@spacing-xxl`: 32px

### 3. 圆角系统

- `@border-radius-sm`: 4px
- `@border-radius-base`: 6px
- `@border-radius-lg`: 8px
- `@border-radius-xl`: 12px

### 4. 阴影系统

- `@box-shadow-light`: 轻微阴影
- `@box-shadow-secondary`: 中等阴影
- `@box-shadow-base`: 标准阴影
- `@box-shadow-heavy`: 重阴影

## 使用方法

### 1. 在 Vue 组件中使用

```vue
<template>
  <div class="my-component">
    <a-card class="base-card">
      <h2 class="page-title">页面标题</h2>
      <a-button class="primary-button">主要按钮</a-button>
      <a-button class="secondary-button">次要按钮</a-button>
    </a-card>
  </div>
</template>

<script setup lang="ts">
// 组件逻辑
</script>

<style scoped lang="less">
.my-component {
  // 使用主题变量
  color: @text-color;
  background: @background-color-base;
  padding: @spacing-lg;

  // 使用预定义样式类
  .page-title {
    font-size: 24px;
    font-weight: @font-weight-semibold;
    color: @text-color;
    margin-bottom: @spacing-lg;
  }
}
</style>
```

### 2. 预定义样式类

#### 布局类

- `.app-layout`: 应用布局容器
- `.app-header`: 头部样式
- `.app-sider`: 侧边栏样式
- `.app-content`: 主内容区样式

#### 页面类

- `.page-container`: 页面容器
- `.page-header`: 页面头部
- `.page-content`: 页面内容

#### 卡片类

- `.base-card`: 基础卡片样式
- `.stat-card`: 统计卡片样式
- `.chart-card`: 图表卡片样式
- `.table-card`: 表格卡片样式

#### 按钮类

- `.base-button`: 基础按钮样式
- `.primary-button`: 主要按钮样式
- `.secondary-button`: 次要按钮样式

#### 表单类

- `.form-container`: 表单容器样式

#### 响应式类

- `.responsive-grid`: 响应式网格
- `.responsive-flex`: 响应式弹性布局
- `.responsive-padding`: 响应式间距

#### 动画类

- `.transition-base`: 基础过渡
- `.transition-fast`: 快速过渡
- `.transition-slow`: 慢速过渡
- `.hover-lift`: 悬停上浮效果
- `.hover-scale`: 悬停缩放效果
- `.hover-shadow`: 悬停阴影效果

#### 工具类

##### 文本颜色

- `.text-primary`: 主色调文本
- `.text-success`: 成功色文本
- `.text-warning`: 警告色文本
- `.text-error`: 错误色文本
- `.text-secondary`: 次要文本
- `.text-disabled`: 禁用文本

##### 背景颜色

- `.bg-primary`: 主色调背景
- `.bg-success`: 成功色背景
- `.bg-warning`: 警告色背景
- `.bg-error`: 错误色背景
- `.bg-light`: 浅色背景

##### 边框颜色

- `.border-primary`: 主色调边框
- `.border-success`: 成功色边框
- `.border-warning`: 警告色边框
- `.border-error`: 错误色边框

##### 间距

- `.m-0`, `.m-xs`, `.m-sm`, `.m-md`, `.m-lg`, `.m-xl`: 外边距
- `.p-0`, `.p-xs`, `.p-sm`, `.p-md`, `.p-lg`, `.p-xl`: 内边距

##### 圆角

- `.rounded-sm`, `.rounded`, `.rounded-lg`, `.rounded-xl`: 圆角

##### 阴影

- `.shadow-light`, `.shadow`, `.shadow-lg`, `.shadow-xl`: 阴影

### 3. 主题切换

项目支持浅色和深色主题切换：

```typescript
import { toggleTheme, setTheme } from '@/config/theme';

// 切换主题
toggleTheme();

// 设置特定主题
setTheme('dark'); // 或 'light'
```

### 4. 响应式设计

使用预定义的断点：

```less
@media (max-width: @screen-md) {
  // 中等屏幕及以下的样式
}

@media (max-width: @screen-sm) {
  // 小屏幕及以下的样式
}
```

## 最佳实践

### 1. 色彩使用

- 主色调用于主要操作按钮、链接、重要信息
- 功能色用于状态提示、警告、错误信息
- 中性色用于文本、边框、背景

### 2. 间距使用

- 使用统一的间距系统
- 页面内容区域使用 24px 间距
- 组件内部使用 16px 间距

### 3. 组件开发

- 优先使用预定义的样式类
- 自定义样式时使用主题变量
- 保持样式的一致性和可维护性

### 4. 响应式设计

- 使用响应式工具类
- 考虑不同屏幕尺寸的用户体验
- 测试各种设备上的显示效果

## 注意事项

1. **样式优先级**: 自定义样式应该覆盖主题样式，注意 CSS 优先级
2. **主题变量**: 修改主题变量会影响整个应用，请谨慎操作
3. **浏览器兼容性**: 确保在目标浏览器中测试样式效果
4. **性能优化**: 避免过度使用复杂的 CSS 选择器和动画

## 扩展指南

### 添加新的主题变量

在 `theme.less` 中添加新的变量：

```less
// 新增变量
@custom-color: #your-color;
@custom-spacing: 20px;
```

### 添加新的样式类

在 `theme.less` 中添加新的样式类：

```less
// 新增样式类
.custom-class {
  color: @custom-color;
  padding: @custom-spacing;
  border-radius: @border-radius-base;
}
```

### 添加新的动画

在 `index.less` 中添加新的动画：

```less
// 新增动画
@keyframes customAnimation {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.custom-animation {
  animation: customAnimation @motion-duration-mid @motion-ease-in-out;
}
```

这个主题样式系统为 fe-integration-om 项目提供了统一、专业、现代的设计基础，确保整个应用具有一致的用户体验。
