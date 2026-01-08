export default {
  // enUS: all rules docs https://eslint.org/docs/rules/
  // zhCN: 所有规则文档 https://www.tkcnn.com/eslint/rules.html

  //表示这是 ESLint 配置文件的根文件，不再往上级目录查找其他配置文件。
  root: true,
  //指定代码运行的环境，这里设置为 "node"，表示代码运行在 Node.js 环境中。
  ignores: [
    'node_modules',
    'dist',
    'build',
    'public',
    'src/assets',
    '.cursor',
    'stats.html',
    'docs',
  ],
  env: {
    node: true,
  },
  //继承一系列预定义的规则配置，Vue、ESLint 推荐规则、TypeScript 相关规则
  extends: [
    'plugin:vue/vue3-essential', // 扩展了 Vue.js 插件提供的针对 Vue 3 版本的核心和基本最佳实践规则。
    'eslint:recommended', // 包含了 ESLint 核心团队推荐的基础代码风格和潜在错误的检查规则
    '@vue/typescript/recommended', // 提供了 Vue.js 和 TypeScript 结合使用的推荐规则集合，确保 TypeScript 在 Vue 项目中的正确使用。
    '@vue/eslint-config-typescript', // 这也是一个为 Vue.js + TypeScript 项目设计的 ESLint 配置，可能与上一条有部分重叠，但通常会提供更全面的 Vue + TypeScript 相关规则。
    'plugin:import/recommended', // 扩展了 ESLint 的 import 插件，该插件提供了对 ES6+、CommonJS 和 AMD 模块的导入检查。
    'plugin:import/typescript', // 专门针对 TypeScript 项目的模块导入进行了增强，确保 TypeScript 类型声明文件（.d.ts）和其他 TS 特定的导入行为符合最佳实践
    'prettier', // 使用 Prettier 作为代码格式化工具
  ],
  //启用了一个名为 "import" 的插件，该插件用于检查 ES6 模块的导入和导出。
  plugins: ['import'],
  //设置解析选项，指定了要使用的 ECMAScript 版本为 2020。
  parserOptions: {
    ecmaVersion: 2020,
  },
  //配置了一系列代码检查规则，包括不同的规则名和对应的规则设置
  rules: {
    // 关闭 Vue 组件名称必须包含多个单词的规则
    'vue/multi-word-component-names': 'off',
    // 关闭不允许将具名导入作为默认导入的规则。
    'import/no-named-as-default': 'off',
    // 关闭不允许将具名导入作为默认导入成员的规则。
    'import/no-named-as-default-member': 'off',
    // 设置为允许计算属性
    'import/namespace': [2, { allowComputed: true }],
    // 要求所有导入都要能够解析到一个模块。但是，以 @ 开头的导入会被忽略。
    'import/no-unresolved': [2, { ignore: ['^@'] }],
    // 要求或禁止类型导入的一致性。这里设置为错误，意味着违反此规则会导致 ESLint 报告错误
    '@typescript-eslint/consistent-type-imports': 'error',
    // 开发环境关闭 不允许使用console的规则，否则设为警告
    'no-console': process.env.NODE_ENV === 'development' ? 'off' : 'warn',
    // 开发环境关闭 不允许使用debugger的规则，否则设为警告
    'no-debugger': process.env.NODE_ENV === 'development' ? 'off' : 'warn',
    // 关闭对象属性名必须用引号包围的规则
    'quote-props': 'off',
    // 要求或禁止对象或数组最后一个元素后的逗号。这里设置为在多行时总是要求有逗号。(主要缓解增加一行对象属性，导致 git 变更记录是两行的情况)
    'comma-dangle': ['error', 'always-multiline'],
    // 要求或禁止逗号的位置。这里设置为逗号必须在一行的结尾。
    'comma-style': ['error', 'last'],
    //  关闭禁止混合使用不同操作符的规则。
    'no-mixed-operators': 'off',
    // 警告 不允许未使用的变量的规则
    'no-unused-vars': ['warn'],
    // 强制代码块的大括号前后面始终存在一个空格
    'block-spacing': ['error', 'always'],
    // 在对象的花括号 {} 内部始终存在一个空格
    'object-curly-spacing': ['error', 'always'],
    // 关闭对语句末尾是否使用分号的检查
    semi: 'off',
    // 使用单引号，并允许模板字面量中的反引号。
    quotes: [
      2,
      'single',
      {
        avoidEscape: true,
        allowTemplateLiterals: true,
      },
    ],

    // vue 项目专用
    // 不会检查组件的 prop 是否定义了默认值
    'vue/require-default-prop': 'off',
    // 不会检查或强制要求单行 HTML 元素内容的换行格式
    'vue/singleline-html-element-content-newline': ['off'],
    // 组件名称强制使用 kebab-case 模式
    'vue/component-name-in-template-casing': [
      'error',
      'kebab-case',
      {
        registeredComponentsOnly: true,
        ignores: [],
      },
    ],
    // 不检测自定义事件名称的格式
    'vue/custom-event-name-casing': 'off',
    // typescript
    // 不会检查或强制要求移除 // @ts-ignore 这类注释
    '@typescript-eslint/ban-ts-ignore': 'off',
    // 禁止在 TypeScript 代码中使用 require() 函数来导入模块
    '@typescript-eslint/no-var-requires': 'off',
    // 禁止在 TypeScript 代码中显式地使用 any 类型。
    '@typescript-eslint/no-explicit-any': 'warn',
    // 不检查或强制要求为函数添加明确的返回类型。
    '@typescript-eslint/explicit-function-return-type': 'off',
    // 不检查或强制要求移除空函数。
    '@typescript-eslint/no-empty-function': 'off',
    // 不会检查或强制要求移除对非空断言的操作符（!）。
    '@typescript-eslint/no-non-null-assertion': 'off',
    // 禁止在 TypeScript 代码中声明未使用的变量、参数和函数
    '@typescript-eslint/no-unused-vars': [
      'error',
      { vars: 'all', args: 'after-used', ignoreRestSiblings: true },
    ],
    // bug fix
    // 不会检查或强制要求在模板字符串的大括号内添加或移除空格
    'template-curly-spacing': 'off',
    // 不会检查或限制在 <script setup> 标签内定义顶层变量。
    'vue/experimental-script-setup-vars': 'off',
    // 不检查或强制要求为函数或方法添加明确的指定其返回类型和参数类型
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    // 强制函数返回类型
    '@typescript-eslint/explicit-function-return-type': 'warn',
    // 强制组件名称使用 PascalCase 命名
    'vue/component-name-in-template-casing': ['error', 'PascalCase'],
    // 强制组件 prop 必须有默认值
    'vue/require-default-prop': 'error',
    // 强制组件 prop 必须有类型
    'vue/require-prop-types': 'error',
  },
};
