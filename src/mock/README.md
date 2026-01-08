# Mock 数据模块

## 目录结构

```
src/mock/
├── data/           # 统一的模拟数据定义
│   └── index.ts    # 所有模拟数据的集中管理
├── modules/        # 按功能模块划分的mock函数
│   ├── asset.ts    # 资产相关mock
│   ├── alert.ts    # 告警相关mock
│   ├── alarmSetting.ts # 告警设置相关mock
│   ├── dashboard.ts # 驾驶舱相关mock
│   └── hostList.ts # 主机列表相关mock
├── index.ts        # Mock入口文件，注册所有接口
└── README.md       # 说明文档
```

## 设计原则

### 1. 数据与逻辑分离

- **data/index.ts**: 集中管理所有模拟数据，便于维护和修改
- **modules/**: 按功能模块划分mock函数，每个模块负责自己的业务逻辑

### 2. 工具函数复用

- **MOCK_UTILS**: 提供通用的工具函数，如分页、参数解析、随机数生成等
- 避免重复代码，提高代码复用性

### 3. 模块化设计

- 每个功能模块独立，便于维护和扩展
- 清晰的接口定义和职责划分

## 使用方式

### 添加新的模拟数据

1. 在 `data/index.ts` 中添加数据定义
2. 在对应的模块文件中添加mock函数
3. 在 `index.ts` 中注册接口

### 示例

```typescript
// 1. 在 data/index.ts 中添加数据
export const MOCK_DATA = {
  NEW_MODULE: {
    LIST: [{ id: 1, name: '示例数据' }],
  },
};

// 2. 在 modules/newModule.ts 中添加函数
export const mockNewModuleList = () => ({
  code: 0,
  message: '操作处理成功',
  data: MOCK_DATA.NEW_MODULE.LIST,
});

// 3. 在 index.ts 中注册
Mock.mock('/api/new-module/list', 'get', mockNewModuleList);
```

## 工具函数

### MOCK_UTILS

- `randomBool()`: 生成随机布尔值
- `randomNumber(min, max)`: 生成指定范围的随机整数
- `randomFloat(min, max, decimals)`: 生成指定范围的随机浮点数
- `randomChoice(array)`: 从数组中随机选择元素
- `generatePagination(data, page, pageSize)`: 生成分页数据
- `parseUrlParams(url)`: 解析URL参数

## 维护说明

1. **数据更新**: 直接修改 `data/index.ts` 中的相应数据
2. **逻辑修改**: 修改对应模块文件中的mock函数
3. **新增接口**: 按照模块划分添加新的mock函数
4. **删除接口**: 从 `index.ts` 中移除对应的Mock.mock调用

## 注意事项

1. 保持数据结构的一致性，确保与API接口定义匹配
2. 使用TypeScript类型定义，提高代码的类型安全性
3. 定期清理不再使用的模拟数据
4. 保持代码注释的完整性和准确性
