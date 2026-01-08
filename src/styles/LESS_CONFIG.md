# Less 样式配置说明

## 概述

本项目配置了完整的 Less 样式解析系统，支持主题变量、自定义函数、全局变量等功能。

## 配置文件

### 1. vite.config.less.ts

主要的 Less 配置文件，包含：

- 全局变量导入
- Less 编译选项
- 自定义函数
- 全局变量

### 2. src/styles/theme.less

主题变量定义文件，包含：

- 色彩系统
- 字体系统
- 间距系统
- 圆角系统
- 阴影系统
- 动画系统
- 断点系统

### 3. src/config/theme-vars.ts

主题变量覆盖配置，用于：

- 动态主题切换
- 主题变量覆盖
- 运行时主题定制

## 配置特性

### 1. 全局变量导入

```typescript
additionalData: `@import "@/styles/theme.less";`,
```

自动导入主题变量文件，所有 Less 文件都可以使用主题变量。

### 2. JavaScript 支持

```typescript
javascriptEnabled: true,
```

启用 JavaScript 表达式支持，可以在 Less 中使用 JavaScript 语法。

### 3. 数学运算

```typescript
math: 'always',
```

启用数学运算，支持加减乘除等运算。

### 4. 全局变量

```typescript
globalVars: {
  '@app-name': '"fe-integration-om"',
  '@app-version': '"1.0.0"',
  '@app-description': '"丝路国脉一体化智能运维平台"',
},
```

定义全局变量，可在所有 Less 文件中使用。

### 5. 自定义函数

```typescript
functions: {
  'add-px': (value: number) => `${value}px`,
  multiply: (a: number, b: number) => `${a * b}px`,
  divide: (a: number, b: number) => `${a / b}px`,
},
```

定义自定义 Less 函数，简化样式编写。

## 文件结构

```
├── vite.config.less.ts          # Less 编译配置
├── vite.config.less.d.ts        # TypeScript 类型声明
├── src/
│   ├── styles/
│   │   ├── theme.less           # 主题变量定义
│   │   ├── index.less           # 样式入口文件
│   │   └── LESS_CONFIG.md       # 配置说明文档
│   └── config/
│       ├── theme.ts             # Ant Design 主题配置
│       └── theme-vars.ts        # 主题变量覆盖配置
```

## 使用方法

### 1. 在 Vue 组件中使用

```vue
<template>
  <div class="my-component">
    <h1 class="title">标题</h1>
    <p class="content">内容</p>
  </div>
</template>

<style scoped lang="less">
.my-component {
  // 使用主题变量
  color: @text-color;
  background: @background-color-base;
  padding: @spacing-lg;
  border-radius: @border-radius-base;

  // 使用数学运算
  margin: @spacing-lg * 2;
  font-size: @font-size-base + 2px;

  // 使用自定义函数
  width: add-px(200);

  // 使用全局变量
  &::before {
    content: @app-name;
  }

  .title {
    font-size: @font-size-lg;
    font-weight: @font-weight-semibold;
    color: @primary-color;
    margin-bottom: @spacing-md;
  }

  .content {
    color: @text-color-secondary;
    line-height: @line-height-base;
  }
}
</style>
```

### 2. 使用主题变量

```less
// 色彩系统
@primary-color: #1677ff;
@success-color: #52c41a;
@warning-color: #faad14;
@error-color: #ff4d4f;

// 文本色
@text-color: #262626;
@text-color-secondary: #8c8c8c;

// 间距
@spacing-xs: 4px;
@spacing-sm: 8px;
@spacing-md: 12px;
@spacing-lg: 16px;
@spacing-xl: 24px;

// 圆角
@border-radius-base: 6px;
@border-radius-lg: 8px;

// 阴影
@box-shadow-base: 0 2px 8px rgba(0, 0, 0, 0.15);
@box-shadow-secondary: 0 2px 4px rgba(0, 0, 0, 0.12);
```

### 3. 使用自定义函数

```less
.my-element {
  // 添加 px 单位
  width: add-px(200);
  height: add-px(100);

  // 数学运算
  padding: multiply(10, 2);
  margin: divide(40, 2);
}
```

### 4. 使用数学运算

```less
.element {
  // 基础运算
  margin: @spacing-lg * 2;
  padding: @spacing-md + 4px;
  font-size: @font-size-base - 2px;

  // 复杂运算
  width: (@spacing-xl * 3) + 20px;
  height: (@spacing-lg * 4) - 10px;
}
```

### 5. 使用 Less 内置函数

```less
.element {
  // 颜色函数
  background: lighten(@primary-color, 20%);
  border: 1px solid darken(@border-color-base, 10%);
  color: fade(@text-color, 80%);

  // 数学函数
  width: percentage(0.5);
  height: round(3.7);
}
```

### 6. 动态主题切换

```typescript
import { updateThemeVars } from '@/config/theme-vars';

// 切换到深色主题
updateThemeVars('dark');

// 切换到浅色主题
updateThemeVars('light');
```

## 最佳实践

### 1. 变量命名规范

- 使用 `@` 前缀
- 使用 kebab-case 命名
- 语义化命名

```less
// 好的命名
@primary-color: #1677ff;
@text-color-secondary: #8c8c8c;
@border-radius-base: 6px;

// 避免的命名
@color: #1677ff;
@text2: #8c8c8c;
@radius: 6px;
```

### 2. 文件组织

- 主题变量放在 `theme.less`
- 组件样式使用 scoped
- 全局样式放在 `index.less`
- 动态主题配置放在 `theme-vars.ts`

### 3. 性能优化

- 避免过度嵌套（不超过 3 层）
- 合理使用变量
- 避免重复计算

```less
// 好的做法
.component {
  @padding: @spacing-lg;

  .item {
    padding: @padding;
  }

  .item-2 {
    padding: @padding * 2;
  }
}

// 避免的做法
.component {
  .item {
    padding: @spacing-lg;
  }

  .item-2 {
    padding: @spacing-lg * 2;
  }
}
```

### 4. 响应式设计

```less
.component {
  padding: @spacing-lg;

  @media (max-width: @screen-md) {
    padding: @spacing-md;
  }

  @media (max-width: @screen-sm) {
    padding: @spacing-sm;
  }
}
```

## 调试技巧

### 1. 开发工具

- 使用浏览器开发者工具查看编译后的 CSS
- 检查变量是否正确应用
- 验证数学运算结果

### 2. 常见问题

- 变量未定义：检查变量名和导入
- 数学运算错误：检查单位一致性
- 函数调用错误：检查函数名和参数

### 3. 调试输出

```less
.debug {
  // 输出变量值
  content: ~'@{primary-color}';

  // 输出计算结果
  width: @spacing-lg * 2;
}
```

## 扩展配置

### 1. 添加新变量

在 `theme.less` 中添加新的变量：

```less
// 新增变量
@custom-color: #your-color;
@custom-spacing: 20px;
```

### 2. 添加新函数

在 `vite.config.less.ts` 的 `functions` 中添加：

```typescript
functions: {
  'custom-function': (value: number) => `custom-${value}`,
},
```

### 3. 添加主题变量覆盖

在 `theme-vars.ts` 中添加：

```typescript
export const lightThemeVars = {
  '@new-color': '#ff0000',
  '@new-spacing': '20px',
};
```

### 4. 添加插件

在 `vite.config.less.ts` 的 `plugins` 中添加：

```typescript
plugins: [
  // Less 插件
],
```

## 配置优势

### 1. 职责分离

- `theme.less`: 静态主题变量定义
- `theme-vars.ts`: 动态主题变量覆盖
- `vite.config.less.ts`: Less 编译配置

### 2. 类型安全

- TypeScript 类型声明
- 编译时错误检查
- IDE 智能提示

### 3. 灵活性

- 支持静态和动态主题
- 易于扩展和维护
- 支持运行时主题切换

### 4. 性能优化

- 开发时生成 sourcemap
- 生产环境压缩优化
- 按需加载支持

这个 Less 配置系统为 fe-integration-om 项目提供了强大而灵活的样式开发能力，支持主题定制、函数扩展、变量管理等高级功能，同时避免了重复定义的问题。
