import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';
import { visualizer } from 'rollup-plugin-visualizer';
import { analyzer } from 'vite-bundle-analyzer';
import lessConfig from './vite.config.less';

const viteConfig = ({ mode }: { mode: string }) => {
  // 加载环境变量，前端通过import.meta.env.VITE_APP_BASE_API获取后端接口地址
  const envDir = resolve(__dirname, 'env');
  const env = loadEnv(mode, envDir);
  console.log('环境变量:', env);
  const baseUrl = env.VITE_API_BASE_URL;

  const isProd = mode === 'production';

  return defineConfig({
    plugins: [vue(), visualizer(), analyzer()],
    // 指定环境变量目录
    envDir: 'env',
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    define: {
      __APP_TITLE__: JSON.stringify(env.VITE_APP_TITLE),
      __API_BASE_URL__: JSON.stringify(env.VITE_API_BASE_URL),
      __MODE__: JSON.stringify(mode),
    },
    css: {
      preprocessorOptions: {
        less: lessConfig,
      },
      // 开发时生成 sourcemap
      devSourcemap: !isProd,
    },
    server: {
      host: '0.0.0.0', // 允许外部访问
      port: Number(env.VITE_PORT) || 3003, // 默认端口3003
      open: false, // 不自动打开浏览器
      proxy: isEmptyPath(baseUrl)
        ? {}
        : {
            '/yth': {
              target: env.VITE_API_PROXY_URL,
              changeOrigin: true,
              // rewrite: (path) => path.replace(/^\/api/, ''),
            },
          },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            vue: ['vue'],
            router: ['vue-router'],
            i18n: ['vue-i18n'],
            ui: ['ant-design-vue'],
            utils: ['axios', 'pinia', 'lodash'],
            mock: ['mockjs'],
          },
        },
      },
      minify: isProd ? 'terser' : false,
      terserOptions: {
        compress: {
          drop_console: isProd,
          drop_debugger: isProd,
        },
      },
      // 资源优化
      assetsInlineLimit: 4096,
      chunkSizeWarningLimit: 1000,
      // 压缩
      cssCodeSplit: false,
      cssMinify: isProd,
      // 产物
      sourcemap: !isProd,
      manifest: isProd,
    },
  });
};

export default viteConfig;

function isEmptyPath(path: string) {
  return path === '/' || path === '' || !path;
}
