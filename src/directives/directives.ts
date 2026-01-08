// src/directives/directives.ts
import type { Directive } from 'vue';

function checkPermission(value: string) {
  console.log(value);
  return true;
}

// 权限指令
export const permission: Directive = {
  mounted(el, binding) {
    const { value } = binding;
    const hasPermission = checkPermission(value);

    if (!hasPermission) {
      el.parentNode?.removeChild(el);
    }
  },
};

// 防抖指令
export const debounce: Directive = {
  mounted(el, binding) {
    const { value, arg = 300 } = binding;
    let timer: number;

    el.addEventListener('click', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        value();
      }, Number(arg));
    });
  },
};

// 节流指令
export const throttle: Directive = {
  mounted(el, binding) {
    const { value, arg = 300 } = binding;
    let lastTime = 0;

    el.addEventListener('click', () => {
      const now = Date.now();
      if (now - lastTime >= Number(arg)) {
        value();
        lastTime = now;
      }
    });
  },
};

// 复制指令
export const copy: Directive = {
  mounted(el, binding) {
    el.addEventListener('click', () => {
      const text = binding.value;
      navigator.clipboard.writeText(text).then(() => {
        // 显示成功提示
      });
    });
  },
};

// 长按指令
export const longpress: Directive = {
  mounted(el, binding) {
    const { value, arg = 500 } = binding;
    let timer: number;

    el.addEventListener('mousedown', () => {
      timer = setTimeout(() => {
        value();
      }, Number(arg));
    });

    el.addEventListener('mouseup', () => {
      clearTimeout(timer);
    });
  },
};
