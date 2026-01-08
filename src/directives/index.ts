import type { App } from 'vue';
import * as directives from './directives';

export default {
  install(app: App) {
    Object.keys(directives).forEach((key) => {
      app.directive(key, directives[key as keyof typeof directives]);
    });
  },
};
