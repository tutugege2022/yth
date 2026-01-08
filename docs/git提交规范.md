
### 1. 配置文件概述

```javascript
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'docs', 'style', 'refactor', 'test', 'chore', 'perf']
    ]
  }
};
```

### 2. 各配置项详细说明

#### `extends: ['@commitlint/config-conventional']`
- **作用**: 继承 Conventional Commits 规范的基础配置
- **Conventional Commits**: 这是一个广泛使用的 Git 提交信息规范，定义了标准的提交信息格式
- **基础规则**: 包括提交信息结构、类型定义、格式要求等

#### `rules.type-enum` 规则配置
```javascript
'type-enum': [
  2,           // 错误级别：2 = error（违反规则时阻止提交）
  'always',    // 应用条件：always = 总是应用此规则
  ['feat', 'fix', 'docs', 'style', 'refactor', 'test', 'chore', 'perf']  // 允许的提交类型
]
```

### 3. 允许的提交类型说明

| 类型 | 说明 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat: 添加用户登录功能` |
| `fix` | 修复bug | `fix: 修复登录页面样式问题` |
| `docs` | 文档更新 | `docs: 更新README文档` |
| `style` | 代码格式调整 | `style: 格式化代码缩进` |
| `refactor` | 代码重构 | `refactor: 重构用户管理模块` |
| `test` | 测试相关 | `test: 添加用户登录单元测试` |
| `chore` | 构建/工具相关 | `chore: 更新依赖包版本` |
| `perf` | 性能优化 | `perf: 优化页面加载速度` |

### 4. 提交信息格式规范

**标准格式**: `type(scope?): subject`

- **type**: 提交类型（必须）
- **scope**: 影响范围（可选）
- **subject**: 简短描述（必须）

**示例**:
```
feat: 添加用户登录功能
fix(auth): 修复登录验证失败问题
docs: 更新API文档
style(login): 调整登录页面样式
```

### 5. 与项目其他工具的集成

从 `package.json` 可以看到项目已经配置了完整的代码质量工具链：

#### Husky + Commitlint
```json
{
  "devDependencies": {
    "@commitlint/cli": "^19.8.1",
    "@commitlint/config-conventional": "^19.8.1",
    "husky": "^9.1.7"
  }
}
```

#### Lint-staged 配置
```json
{
  "lint-staged": {
    "*.{js,ts,vue}": [
      "eslint --fix",
      "prettier --write"
    ]
  }
}
```

### 6. 工作流程

1. **开发阶段**: 开发者编写代码
2. **提交前**: Husky 触发 pre-commit hook
3. **代码检查**: lint-staged 运行 ESLint 和 Prettier
4. **提交时**: commitlint 检查提交信息格式
5. **验证通过**: 允许提交到 Git

### 7. 配置的优势

#### 团队协作
- **统一标准**: 所有团队成员使用相同的提交信息格式
- **可读性强**: 清晰的提交历史，便于代码审查
- **自动化**: 自动检查，减少人为错误

#### 项目管理
- **版本管理**: 便于生成 CHANGELOG
- **发布管理**: 自动识别功能、修复、破坏性变更
- **代码追踪**: 快速定位特定类型的变更

#### 开发效率
- **快速理解**: 通过提交信息快速了解代码变更
- **问题定位**: 便于追踪 bug 修复历史
- **功能追踪**: 清晰的功能开发历史

### 8. 使用建议

#### 提交信息最佳实践
1. **简洁明了**: 用简洁的语言描述变更
2. **具体明确**: 避免模糊的描述
3. **一致性**: 保持团队内的命名一致性
4. **完整性**: 包含足够的信息便于理解

#### 错误处理
如果提交信息不符合规范，commitlint 会阻止提交并显示错误信息，需要修改提交信息后重新提交。

这个配置确保了项目的代码提交规范，提高了团队协作效率和代码质量。