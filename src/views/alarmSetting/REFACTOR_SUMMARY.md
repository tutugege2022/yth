# 告警设置页面重构总结

## 重构概述

本次重构将告警设置页面从原有的自定义实现迁移到使用公共组件和方法，提高了代码复用性和维护性。

## 使用的公共组件和方法

### 1. 公共组件

#### BaseTable

- **用途**: 替换原有的表格和搜索区域
- **优势**:
  - 统一的搜索、分页、刷新功能
  - 支持自定义搜索表单和列渲染
  - 提供统一的表格操作接口

#### BaseSwitch

- **用途**: 替换原有的AlarmSwitch组件
- **优势**:
  - 统一的开关功能
  - 支持自定义文本和状态
  - 更好的类型安全

### 2. 公共组合式函数

#### useTableData

- **用途**: 替换原有的数据管理逻辑
- **优势**:
  - 统一的表格数据加载、搜索、分页功能
  - 支持数据转换和错误处理
  - 减少重复代码

#### useApiRequest

- **用途**: 用于API请求管理
- **优势**:
  - 统一的加载状态、错误处理和成功处理
  - 支持自定义提示消息
  - 更好的用户体验

### 3. 公共工具函数

#### TableColumnBuilder

- **用途**: 用于构建表格列配置
- **优势**:
  - 链式调用，易于使用
  - 预定义的列创建函数
  - 更好的代码可读性

#### isValidIpAddress

- **用途**: IP地址验证
- **优势**:
  - 统一的验证逻辑
  - 可复用的验证函数

## 重构前后对比

### 重构前

```vue
<template>
  <div class="alarm-setting-page">
    <a-card :bordered="false">
      <!-- 自定义搜索区域 -->
      <div class="header-row">
        <span class="title">{{ $t('alarmSetting.title') }}</span>
        <div class="header-actions">
          <a-input-search v-model:value="searchForm.ipAddress" />
          <a-button @click="handleRefresh">刷新</a-button>
        </div>
      </div>

      <!-- 自定义表格 -->
      <a-table :columns="tableColumns" :data-source="alarmList" />

      <!-- 自定义分页 -->
      <a-pagination />
    </a-card>
  </div>
</template>

<script setup>
// 自定义组合式函数
const { loading, alarmList, handleSearch, handleRefresh } = useAlarmSetting();

// 自定义表格列配置
const tableColumns = computed(() => [
  { title: '序号', dataIndex: 'index' },
  { title: 'IP', dataIndex: 'ipAddress' },
  // ... 更多列配置
]);
</script>
```

### 重构后

```vue
<template>
  <div class="alarm-setting-page">
    <BaseTable
      :data-source="state.dataSource"
      :columns="tableColumns"
      :loading="state.loading"
      :current-page="state.currentPage"
      :page-size="state.pageSize"
      :total="state.total"
      :search-form="searchForm"
      @search="handleSearch"
      @refresh="handleRefresh"
      @reset="handleReset"
      @table-change="handleTableChange"
    >
      <!-- 自定义搜索表单 -->
      <template #search-form>
        <a-form-item :label="t('alarmSetting.search.ip')">
          <a-input-search v-model:value="searchForm.ipAddress" />
        </a-form-item>
      </template>

      <!-- 自定义列渲染 -->
      <template #alarmHostOffline="{ record }">
        <BaseSwitch
          :active="record.alarmHostOffline"
          @change="(value) => handleSwitch(record, 'alarmHostOffline', value)"
        />
      </template>
    </BaseTable>
  </div>
</template>

<script setup>
// 使用公共组合式函数
const {
  state,
  searchForm,
  fetchData,
  handleSearch,
  handleRefresh,
  handleReset,
  handleTableChange,
} =
  useTableData <
  AlarmSetting >
  {
    fetchApi: getAlarmSettingList,
    dataTransformer: (data) => data.records || [],
    totalTransformer: (data) => data.total || 0,
  };

// 使用公共工具函数
const tableColumns = computed(() => {
  return new TableColumnBuilder()
    .addIndex(t('alarmSetting.table.index'), 60, 'left')
    .addColumn('ipAddress', t('alarmSetting.table.ip'), { width: 120 })
    .addColumn('alarmHostOffline', t('alarmSetting.table.hostOfflineAlarm'), {
      width: 120,
      slots: { customRender: 'alarmHostOffline' },
    })
    .build();
});
</script>
```

## 多语言更新

### 新增的公共多语言键

在 `src/locale/lang/zh.ts` 和 `src/locale/lang/en.ts` 中添加了以下公共多语言键：

```typescript
common: {
  // 基础操作
  search: '搜索',
  refresh: '刷新',
  reset: '重置',
  loading: '加载中...',

  // 状态
  success: '成功',
  error: '错误',
  warning: '警告',
  info: '信息',

  // 操作
  confirm: '确认',
  cancel: '取消',
  save: '保存',
  delete: '删除',
  edit: '编辑',
  add: '添加',

  // 分页
  total: '总计',
  items: '条',
  current: '当前',

  // 验证
  invalidInput: '输入无效',
  requiredField: '必填字段',

  // 更多键...
}
```

## 重构优势

### 1. 代码复用性

- 使用公共组件减少了重复代码
- 统一的接口和样式规范
- 更好的组件化开发

### 2. 维护性

- 集中管理公共逻辑
- 统一的错误处理和用户反馈
- 更容易进行全局修改

### 3. 开发效率

- 快速构建新页面
- 减少样板代码
- 更好的开发体验

### 4. 用户体验

- 统一的界面风格
- 一致的操作流程
- 更好的交互体验

### 5. 类型安全

- 完整的 TypeScript 类型支持
- 更好的代码提示
- 减少运行时错误

## 测试验证

创建了测试页面 `src/views/alarmSetting/test.vue` 来验证公共组件的功能：

- BaseCard 组件测试
- BaseSwitch 组件测试
- BaseProgress 组件测试
- BaseTable 组件测试

## 后续建议

### 1. 逐步迁移

- 建议逐步将其他页面迁移到公共组件
- 优先迁移功能相似的页面
- 保持向后兼容

### 2. 持续优化

- 根据实际使用情况优化公共组件
- 添加更多实用的功能
- 完善文档和示例

### 3. 团队协作

- 制定公共组件使用规范
- 建立代码审查机制
- 定期分享最佳实践

## 总结

通过本次重构，告警设置页面成功使用了公共组件和方法，实现了：

1. **代码简化**: 从 292 行代码减少到约 200 行
2. **功能增强**: 获得了更好的搜索、分页、错误处理功能
3. **维护性提升**: 使用统一的组件和逻辑
4. **开发效率提高**: 减少了重复代码编写

这次重构为后续的页面开发提供了良好的基础，建议在团队中推广使用这些公共组件和方法。
