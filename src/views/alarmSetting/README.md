# 告警设置页面

## 页面概述

告警设置页面用于管理系统中各个资产的告警配置，包括主机离线、CPU、内存、磁盘、温度、功耗等告警开关的设置。

## 目录结构

```
alarmSetting/
├── index.vue                 # 页面主组件
├── components/               # 页面私有组件
│   ├── AlarmSwitch.vue      # 告警开关组件
│   └── index.ts             # 组件导出
├── composables/             # 页面私有组合式函数
│   ├── useAlarmSetting.ts   # 告警设置业务逻辑
│   └── index.ts             # 组合式函数导出
├── types/                   # 页面私有类型定义
│   └── index.ts             # 类型导出
├── constants/               # 页面私有常量
│   └── index.ts             # 常量导出
├── utils/                   # 页面私有工具函数
│   └── index.ts             # 工具函数导出
└── README.md                # 页面文档
```

## 功能特性

### 1. 数据展示

- 支持分页显示告警配置列表
- 显示IP地址、各种告警开关状态、更新时间等信息
- 序号自动计算，支持分页

### 2. 搜索功能

- 支持按IP地址搜索
- 实时验证IP地址格式
- 防抖处理，提升用户体验

### 3. 告警开关管理

- 支持单独开关各种告警类型
- 支持批量开启/关闭所有告警
- 实时状态反馈和错误处理

### 4. 用户体验优化

- 加载状态显示
- 错误提示和成功反馈
- 响应式设计
- 国际化支持

## 组件说明

### AlarmSwitch 组件

可复用的告警开关组件，提供统一的开关交互体验。

**Props:**

- `active`: 是否激活状态
- `loading`: 加载状态
- `disabled`: 是否禁用
- `onText`: 开启状态文本
- `offText`: 关闭状态文本

**Events:**

- `change`: 状态改变事件

## 组合式函数

### useAlarmSetting

提供告警设置页面的完整业务逻辑。

**返回值:**

- `loading`: 加载状态
- `alarmList`: 告警列表数据
- `total`: 总数据量
- `currentPage`: 当前页码
- `pageSize`: 每页大小
- `searchForm`: 搜索表单
- `handleSearch`: 搜索处理
- `handlePageChange`: 分页处理
- `handleSwitch`: 开关处理
- `handleStopAllAlarms`: 批量开关处理
- `handleRefresh`: 刷新处理
- `areAllAlarmsClosed`: 判断是否所有告警都关闭

## 工具函数

### 核心工具函数

- `areAllAlarmsClosed`: 判断是否所有告警都关闭
- `buildUpdateParams`: 构建单个告警更新参数
- `buildBatchUpdateParams`: 构建批量告警更新参数
- `debounce`: 防抖函数
- `isValidIpAddress`: IP地址格式验证
- `formatTime`: 时间格式化

## 常量配置

### 主要常量

- `ALARM_SWITCH_CONFIG`: 告警开关配置
- `DEFAULT_PAGINATION`: 默认分页配置
- `TABLE_CONFIG`: 表格配置
- `ERROR_MESSAGES`: 错误消息配置
- `LOADING_CONFIG`: 加载状态配置

## 类型定义

### 核心类型

- `AlarmSwitchType`: 告警开关类型
- `TableColumn`: 表格列配置类型
- `SearchForm`: 搜索表单类型
- `PaginationParams`: 分页参数类型
- `AlarmSettingState`: 告警设置页面状态类型
- `AlarmSettingActions`: 告警设置页面操作类型

## 使用示例

```vue
<template>
  <div class="alarm-setting-page">
    <!-- 页面内容 -->
  </div>
</template>

<script setup lang="ts">
import { useAlarmSetting } from './composables';
import { AlarmSwitch } from './components';

const { loading, alarmList, handleSwitch, handleSearch } = useAlarmSetting();
</script>
```

## 开发规范

### 1. 代码组织

- 遵循单一职责原则
- 使用 TypeScript 严格类型检查
- 组件和函数职责明确

### 2. 错误处理

- 统一的错误处理机制
- 用户友好的错误提示
- 完善的边界情况处理

### 3. 性能优化

- 防抖处理搜索操作
- 合理的加载状态管理
- 避免不必要的重复渲染

### 4. 可维护性

- 清晰的代码结构
- 完善的类型定义
- 详细的注释说明

## 注意事项

1. **数据验证**: 所有用户输入都需要进行验证
2. **错误处理**: 网络请求失败时要有适当的错误处理
3. **状态管理**: 确保状态更新的一致性
4. **用户体验**: 提供及时的反馈和加载状态
5. **国际化**: 所有用户可见文本都要支持多语言

## 更新日志

### v1.0.0 (2024-01-01)

- 初始版本发布
- 支持基本的告警开关功能
- 支持搜索和分页
- 完整的类型定义和错误处理
