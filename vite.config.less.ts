// Less 配置
const lessConfig = {
  // 全局 Less 变量导入
  additionalData: `@import "@/styles/theme.less";`,

  // Less 配置选项
  javascriptEnabled: true,

  // 数学运算模式
  math: 'always',

  // 全局变量（应用级别的变量，不重复主题变量）
  globalVars: {
    '@app-name': '"fe-integration-om"',
    '@app-version': '"1.0.0"',
    '@app-description': '"丝路国脉一体化智能运维平台"',
  },

  // 函数
  functions: {
    // 自定义 Less 函数
    'add-px': (value: number) => `${value}px`,
    multiply: (a: number, b: number) => `${a * b}px`,
    divide: (a: number, b: number) => `${a / b}px`,
  },

  // 插件
  plugins: [
    // 可以添加 Less 插件
  ],
};

export default lessConfig;
