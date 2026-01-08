import storage from '@/utils/Storage';
import { env } from './env';

export default {
  lang: storage.get('lang') || getBrowserLang(),
  env,
};

function getBrowserLang() {
  const lang = navigator.language.toLowerCase();
  return lang.startsWith('zh') ? 'zh-CN' : 'en-US';
}
