import { createApp } from 'vue';
import { ConfigProvider } from 'ant-design-vue';
import Antd from 'ant-design-vue';
import '@/assets/iconfont/iconfont.css';
import '@/assets/iconfont/iconfont.js';
import './styles/index.less';
import App from './App.vue';
import i18n from './locale/i18n';
import router from './router';
import config from './config';
import { getCurrentTheme } from './config/theme';
import pinia from './store';

const app = createApp(App);

// 获取当前主题配置
const currentTheme = getCurrentTheme();

if (config.env.MODE === 'mock') {
  import('./mock').then(() => {
    console.log('🐻 MockJS 已启动，模拟接口已配置');
  });
}

app.use(i18n);
app.use(pinia);
app.use(Antd);

// 应用主题配置
app.use(ConfigProvider, {
  theme: currentTheme,
});

app.use(router);

app.mount('#app');
