// 主题变量覆盖配置
// 用于动态主题切换和主题定制

import { darkTheme, lightTheme } from './theme';

// 获取当前主题变量
export function getCurrentThemeVars(theme: 'light' | 'dark' = 'light') {
  return theme === 'dark' ? darkTheme : lightTheme;
}

// 动态更新主题变量
export function updateThemeVars(theme: 'light' | 'dark') {
  const vars = getCurrentThemeVars(theme);

  // 这里可以实现动态主题切换逻辑
  // 例如：通过 CSS 变量或动态样式注入

  return vars;
}
