import { createI18n } from 'vue-i18n';
import en from './lang/en';
import zh from './lang/zh';
import config from '@/config';

const messages = {
  'zh-CN': zh,
  'en-US': en,
};

const i18n = createI18n({
  legacy: false,
  locale: config.lang,
  messages,
});

export default i18n;
