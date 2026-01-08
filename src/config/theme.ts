// 浅色主题配置
export const lightTheme = {
  token: {
    // 主色调
    colorPrimary: '#1677ff',
    colorPrimaryHover: '#4096ff',
    colorPrimaryActive: '#0958d9',
    colorPrimaryBg: '#e6f4ff',
    colorPrimaryBgHover: '#bae0ff',
    colorPrimaryBorder: '#91caff',
    colorPrimaryBorderHover: '#69b1ff',
    colorPrimaryText: '#ffffff',
    colorPrimaryTextHover: '#ffffff',
    colorPrimaryTextActive: '#ffffff',

    // 功能色
    colorSuccess: '#52c41a',
    colorSuccessHover: '#73d13d',
    colorSuccessActive: '#389e0d',
    colorSuccessBg: '#f6ffed',
    colorSuccessBgHover: '#d9f7be',
    colorSuccessBorder: '#b7eb8f',
    colorSuccessBorderHover: '#95de64',
    colorSuccessText: '#ffffff',
    colorSuccessTextHover: '#ffffff',
    colorSuccessTextActive: '#ffffff',

    colorWarning: '#faad14',
    colorWarningHover: '#ffc53d',
    colorWarningActive: '#d48806',
    colorWarningBg: '#fffbe6',
    colorWarningBgHover: '#fff1b8',
    colorWarningBorder: '#ffe58f',
    colorWarningBorderHover: '#ffd666',
    colorWarningText: '#ffffff',
    colorWarningTextHover: '#ffffff',
    colorWarningTextActive: '#ffffff',

    colorError: '#ff4d4f',
    colorErrorHover: '#ff7875',
    colorErrorActive: '#d9363e',
    colorErrorBg: '#fff2f0',
    colorErrorBgHover: '#ffccc7',
    colorErrorBorder: '#ffccc7',
    colorErrorBorderHover: '#ffa39e',
    colorErrorText: '#ffffff',
    colorErrorTextHover: '#ffffff',
    colorErrorTextActive: '#ffffff',

    colorInfo: '#1677ff',
    colorInfoHover: '#4096ff',
    colorInfoActive: '#0958d9',
    colorInfoBg: '#e6f4ff',
    colorInfoBgHover: '#bae0ff',
    colorInfoBorder: '#91caff',
    colorInfoBorderHover: '#69b1ff',
    colorInfoText: '#ffffff',
    colorInfoTextHover: '#ffffff',
    colorInfoTextActive: '#ffffff',

    // 文本色
    colorText: '#262626',
    colorTextSecondary: '#8c8c8c',
    colorTextTertiary: '#bfbfbf',
    colorTextQuaternary: '#d9d9d9',
    colorTextDisabled: '#bfbfbf',

    // 边框色
    colorBorder: '#d9d9d9',
    colorBorderSecondary: '#f0f0f0',
    colorBorderTertiary: '#f5f5f5',

    // 背景色
    colorBgContainer: '#ffffff',
    colorBgLayout: '#f5f5f5',
    colorBgElevated: '#ffffff',
    colorBgSpotlight: '#ffffff',
    colorBgBlur: 'rgba(255, 255, 255, 0.8)',

    // 圆角
    borderRadius: 6,
    borderRadiusLG: 8,
    borderRadiusSM: 4,
    borderRadiusXS: 2,

    // 阴影
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
    boxShadowSecondary: '0 2px 4px rgba(0, 0, 0, 0.12)',
    boxShadowTertiary: '0 1px 2px rgba(0, 0, 0, 0.08)',

    // 字体
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontSize: 14,
    fontSizeLG: 16,
    fontSizeSM: 12,
    fontSizeXL: 20,
    fontSizeHeading1: 38,
    fontSizeHeading2: 30,
    fontSizeHeading3: 24,
    fontSizeHeading4: 20,
    fontSizeHeading5: 16,

    // 字重
    fontWeightStrong: 600,
    fontWeightStronger: 700,

    // 行高
    lineHeight: 1.5715,
    lineHeightLG: 1.5,
    lineHeightSM: 1.66667,

    // 间距
    padding: 16,
    paddingLG: 24,
    paddingSM: 12,
    paddingXS: 8,
    paddingXXS: 4,

    margin: 16,
    marginLG: 24,
    marginSM: 12,
    marginXS: 8,
    marginXXS: 4,

    // 动画
    motionDurationFast: '0.1s',
    motionDurationMid: '0.2s',
    motionDurationSlow: '0.3s',
    motionEaseInOut: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
    motionEaseOut: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    motionEaseIn: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
    motionEaseInBack: 'cubic-bezier(0.6, -0.28, 0.735, 0.045)',
    motionEaseOutBack: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',

    // 控制高度
    controlHeight: 32,
    controlHeightLG: 40,
    controlHeightSM: 24,
    controlHeightXS: 16,

    // 屏幕断点
    screenXS: 480,
    screenSM: 576,
    screenMD: 768,
    screenLG: 992,
    screenXL: 1200,
    screenXXL: 1600,
  },

  // 组件级别主题
  components: {
    // 按钮主题
    Button: {
      borderRadius: 6,
      controlHeight: 32,
      controlHeightLG: 40,
      controlHeightSM: 24,
      controlHeightXS: 16,
      paddingInline: 16,
      paddingInlineLG: 16,
      paddingInlineSM: 8,
      paddingInlineXS: 4,
      fontSize: 14,
      fontSizeLG: 16,
      fontSizeSM: 12,
      fontSizeXS: 12,
      fontWeight: 400,
      fontWeightStrong: 600,
      fontWeightStronger: 700,
      boxShadow: 'none',
      boxShadowSecondary: 'none',
      boxShadowTertiary: 'none',
      boxShadowHover: '0 2px 4px rgba(0, 0, 0, 0.12)',
      boxShadowActive: '0 1px 2px rgba(0, 0, 0, 0.08)',
    },

    // 卡片主题
    Card: {
      borderRadius: 8,
      borderRadiusLG: 12,
      borderRadiusSM: 6,
      borderRadiusXS: 4,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
      boxShadowSecondary: '0 2px 4px rgba(0, 0, 0, 0.12)',
      boxShadowTertiary: '0 1px 2px rgba(0, 0, 0, 0.08)',
      boxShadowHover: '0 4px 12px rgba(0, 0, 0, 0.2)',
      boxShadowActive: '0 2px 8px rgba(0, 0, 0, 0.15)',
      padding: 24,
      paddingLG: 32,
      paddingSM: 16,
      paddingXS: 12,
      paddingXXS: 8,
      margin: 0,
      marginLG: 0,
      marginSM: 0,
      marginXS: 0,
      marginXXS: 0,
    },

    // 表格主题
    Table: {
      borderRadius: 8,
      borderRadiusLG: 12,
      borderRadiusSM: 6,
      borderRadiusXS: 4,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
      boxShadowSecondary: '0 2px 4px rgba(0, 0, 0, 0.12)',
      boxShadowTertiary: '0 1px 2px rgba(0, 0, 0, 0.08)',
      boxShadowHover: '0 4px 12px rgba(0, 0, 0, 0.2)',
      boxShadowActive: '0 2px 8px rgba(0, 0, 0, 0.15)',
      headerBg: '#fafafa',
      headerColor: '#262626',
      headerSplitColor: '#f0f0f0',
      rowHoverBg: '#f5f5f5',
      rowSelectedBg: '#e6f4ff',
      rowSelectedHoverBg: '#bae0ff',
      rowExpandedBg: '#fafafa',
      footerBg: '#fafafa',
      footerColor: '#262626',
      footerSplitColor: '#f0f0f0',
    },

    // 表单主题
    Form: {
      labelColor: '#262626',
      labelFontSize: 14,
      labelFontSizeLG: 16,
      labelFontSizeSM: 12,
      labelFontSizeXS: 10,
      labelFontWeight: 500,
      labelFontWeightStrong: 600,
      labelFontWeightStronger: 700,
      labelHeight: 32,
      labelHeightLG: 40,
      labelHeightSM: 24,
      labelHeightXS: 16,
      labelColonMarginInlineEnd: 8,
      labelColonMarginInlineStart: 0,
      labelRequiredMarkColor: '#ff4d4f',
      labelOptionalMarkColor: '#8c8c8c',
      labelOptionalMarkFontSize: 12,
      labelOptionalMarkFontWeight: 400,
      labelOptionalMarkMarginInlineStart: 4,
      labelOptionalMarkMarginInlineEnd: 0,
    },

    // 输入框主题
    Input: {
      borderRadius: 6,
      controlHeight: 32,
      controlHeightLG: 40,
      controlHeightSM: 24,
      controlHeightXS: 16,
      paddingInline: 12,
      paddingInlineLG: 16,
      paddingInlineSM: 8,
      paddingInlineXS: 4,
      fontSize: 14,
      fontSizeLG: 16,
      fontSizeSM: 12,
      fontSizeXS: 10,
      fontWeight: 400,
      fontWeightStrong: 600,
      fontWeightStronger: 700,
      boxShadow: 'none',
      boxShadowSecondary: 'none',
      boxShadowTertiary: 'none',
      boxShadowHover: '0 2px 4px rgba(0, 0, 0, 0.12)',
      boxShadowActive: '0 1px 2px rgba(0, 0, 0, 0.08)',
      boxShadowFocus: '0 0 0 2px rgba(22, 119, 255, 0.2)',
    },

    // 选择器主题
    Select: {
      borderRadius: 6,
      controlHeight: 32,
      controlHeightLG: 40,
      controlHeightSM: 24,
      controlHeightXS: 16,
      paddingInline: 12,
      paddingInlineLG: 16,
      paddingInlineSM: 8,
      paddingInlineXS: 4,
      fontSize: 14,
      fontSizeLG: 16,
      fontSizeSM: 12,
      fontSizeXS: 10,
      fontWeight: 400,
      fontWeightStrong: 600,
      fontWeightStronger: 700,
      boxShadow: 'none',
      boxShadowSecondary: 'none',
      boxShadowTertiary: 'none',
      boxShadowHover: '0 2px 4px rgba(0, 0, 0, 0.12)',
      boxShadowActive: '0 1px 2px rgba(0, 0, 0, 0.08)',
      boxShadowFocus: '0 0 0 2px rgba(22, 119, 255, 0.2)',
    },

    // 菜单主题
    Menu: {
      borderRadius: 6,
      borderRadiusLG: 8,
      borderRadiusSM: 4,
      borderRadiusXS: 2,
      itemBorderRadius: 6,
      itemMarginInline: 0,
      itemMarginBlock: 4,
      itemPaddingInline: 16,
      itemPaddingBlock: 8,
      itemHeight: 40,
      itemHeightLG: 48,
      itemHeightSM: 32,
      itemHeightXS: 24,
      itemFontSize: 14,
      itemFontSizeLG: 16,
      itemFontSizeSM: 12,
      itemFontSizeXS: 10,
      itemFontWeight: 400,
      itemFontWeightStrong: 600,
      itemFontWeightStronger: 700,
      itemColor: '#262626',
      itemColorHover: '#1677ff',
      itemColorSelected: '#1677ff',
      itemColorDisabled: '#bfbfbf',
      itemBg: 'transparent',
      itemBgHover: '#f5f5f5',
      itemBgSelected: '#e6f4ff',
      itemBgDisabled: '#f5f5f5',
      darkItemBg: '#001529',
      darkItemBgHover: '#002140',
      darkItemBgSelected: '#1677ff',
      darkItemBgDisabled: '#001529',
      darkItemColor: '#ffffff',
      darkItemColorHover: '#ffffff',
      darkItemColorSelected: '#ffffff',
      darkItemColorDisabled: '#666666',
    },
  },
};

// 深色主题配置
export const darkTheme = {
  token: {
    // 深色主题主色调
    colorPrimary: '#1677ff',
    colorPrimaryHover: '#4096ff',
    colorPrimaryActive: '#0958d9',
    colorPrimaryBg: '#111b26',
    colorPrimaryBgHover: '#112a45',
    colorPrimaryBorder: '#177ddc',
    colorPrimaryBorderHover: '#1890ff',
    colorPrimaryText: '#ffffff',
    colorPrimaryTextHover: '#ffffff',
    colorPrimaryTextActive: '#ffffff',

    // 深色背景
    colorBgContainer: '#001529',
    colorBgLayout: '#001529',
    colorBgElevated: '#002140',
    colorBgSpotlight: '#001529',
    colorBgBlur: 'rgba(0, 21, 41, 0.8)',

    // 深色文本
    colorText: '#ffffff',
    colorTextSecondary: '#a6a6a6',
    colorTextTertiary: '#666666',
    colorTextQuaternary: '#404040',
    colorTextDisabled: '#666666',

    // 深色边框
    colorBorder: '#303030',
    colorBorderSecondary: '#1f1f1f',
    colorBorderTertiary: '#262626',

    // 其他配置与浅色主题相同
    borderRadius: 6,
    borderRadiusLG: 8,
    borderRadiusSM: 4,
    borderRadiusXS: 2,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
    boxShadowSecondary: '0 2px 4px rgba(0, 0, 0, 0.12)',
    boxShadowTertiary: '0 1px 2px rgba(0, 0, 0, 0.08)',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontSize: 14,
    fontSizeLG: 16,
    fontSizeSM: 12,
    fontSizeXL: 20,
    fontSizeHeading1: 38,
    fontSizeHeading2: 30,
    fontSizeHeading3: 24,
    fontSizeHeading4: 20,
    fontSizeHeading5: 16,
    fontWeightStrong: 600,
    fontWeightStronger: 700,
    lineHeight: 1.5715,
    lineHeightLG: 1.5,
    lineHeightSM: 1.66667,
    padding: 16,
    paddingLG: 24,
    paddingSM: 12,
    paddingXS: 8,
    paddingXXS: 4,
    margin: 16,
    marginLG: 24,
    marginSM: 12,
    marginXS: 8,
    marginXXS: 4,
    motionDurationFast: '0.1s',
    motionDurationMid: '0.2s',
    motionDurationSlow: '0.3s',
    motionEaseInOut: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
    motionEaseOut: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    motionEaseIn: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
    motionEaseInBack: 'cubic-bezier(0.6, -0.28, 0.735, 0.045)',
    motionEaseOutBack: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    controlHeight: 32,
    controlHeightLG: 40,
    controlHeightSM: 24,
    controlHeightXS: 16,
    screenXS: 480,
    screenSM: 576,
    screenMD: 768,
    screenLG: 992,
    screenXL: 1200,
    screenXXL: 1600,
  },

  components: {
    Menu: {
      darkItemBg: '#001529',
      darkItemBgHover: '#002140',
      darkItemBgSelected: '#1677ff',
      darkItemBgDisabled: '#001529',
      darkItemColor: '#ffffff',
      darkItemColorHover: '#ffffff',
      darkItemColorSelected: '#ffffff',
      darkItemColorDisabled: '#666666',
    },
  },
};

// 获取当前主题
export function getCurrentTheme() {
  const isDarkMode = localStorage.getItem('theme') === 'dark';
  return isDarkMode ? darkTheme : lightTheme;
}

// 切换主题
export function toggleTheme() {
  const currentTheme = localStorage.getItem('theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', newTheme);
  return newTheme === 'dark' ? darkTheme : lightTheme;
}

// 设置主题
export function setTheme(themeName: 'light' | 'dark') {
  localStorage.setItem('theme', themeName);
  return themeName === 'dark' ? darkTheme : lightTheme;
}
