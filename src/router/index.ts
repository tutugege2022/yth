import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '@/store/user';
import { message } from 'ant-design-vue';
import routes from './routes';

const router = createRouter({
  history: createWebHistory(),
  routes: routes,
});

// 路由守卫
router.beforeEach(async (to) => {
  const userStore = useUserStore();

  // 初始化用户状态
  userStore.initUserState();

  // 检查路由是否需要认证
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth !== false);

  if (requiresAuth) {
    // 需要认证的路由
    if (!userStore.isLoggedIn || !userStore.getToken()) {
      // 未登录，重定向到登录页
      message.warning('请先登录');
      return {
        path: '/login',
        query: { redirect: to.fullPath },
      };
    }

    // 已登录，检查用户信息是否存在
    if (!userStore.userInfo) {
      try {
        // 尝试从localStorage恢复用户信息
        const storedUserInfo = userStore.getUserInfoFromStorage();
        if (!storedUserInfo) {
          // 用户信息不存在，清除token并重定向到登录页
          userStore.logout();
          message.warning('登录已过期，请重新登录');
          return {
            path: '/login',
            query: { redirect: to.fullPath },
          };
        }
      } catch (error) {
        console.error('获取用户信息失败:', error);
        userStore.logout();
        message.warning('登录已过期，请重新登录');
        return {
          path: '/login',
          query: { redirect: to.fullPath },
        };
      }
    }
  }

  // 如果已登录用户访问登录页，重定向到首页
  if (to.path === '/login' && userStore.isLoggedIn) {
    const redirect = to.query.redirect as string;
    return {
      path: redirect || '/dashboard',
    };
  }

  // 正常放行
  return true;
});

export default router;
