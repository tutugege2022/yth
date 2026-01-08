import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export interface UserInfo {
  id: number;
  username: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref<string>('');
  const userInfo = ref<UserInfo | null>(null);
  const isLoggedIn = ref<boolean>(false);

  // 计算属性
  const isAdmin = computed(() => userInfo.value?.role === 'admin');
  const isOperator = computed(() => userInfo.value?.role === 'operator');
  const isViewer = computed(() => userInfo.value?.role === 'viewer');

  // 获取token（从localStorage或URL参数）
  const getToken = () => {
    if (token.value) {
      return token.value;
    }

    // 从localStorage获取
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      token.value = storedToken;
      return storedToken;
    }

    // 从URL参数获取
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get('token');
    if (urlToken) {
      token.value = urlToken;
      localStorage.setItem('token', urlToken);
      return urlToken;
    }

    return '';
  };

  // 设置token
  const setToken = (newToken: string) => {
    token.value = newToken;
    localStorage.setItem('token', newToken);
    isLoggedIn.value = true;
  };

  // 设置用户信息
  const setUserInfo = (info: UserInfo) => {
    userInfo.value = info;
    localStorage.setItem('userInfo', JSON.stringify(info));
    isLoggedIn.value = true;
  };

  // 获取用户信息（从localStorage）
  const getUserInfoFromStorage = (): UserInfo | null => {
    try {
      const stored = localStorage.getItem('userInfo');
      if (stored) {
        const parsed = JSON.parse(stored);
        userInfo.value = parsed;
        return parsed;
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
    }
    return null;
  };

  // 初始化用户状态
  const initUserState = () => {
    const storedToken = getToken();
    const storedUserInfo = getUserInfoFromStorage();

    if (storedToken && storedUserInfo) {
      isLoggedIn.value = true;
    }
  };

  // 退出登录
  const logout = () => {
    token.value = '';
    userInfo.value = null;
    isLoggedIn.value = false;
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
  };

  // 检查是否有权限访问某个路由
  const hasPermission = (requiredRole?: string) => {
    if (!isLoggedIn.value || !userInfo.value) {
      return false;
    }

    if (!requiredRole) {
      return true;
    }

    const userRole = userInfo.value.role;

    // 权限层级：admin > operator > viewer
    const roleLevels = {
      admin: 3,
      operator: 2,
      viewer: 1,
    };

    return (
      roleLevels[userRole as keyof typeof roleLevels] >=
      roleLevels[requiredRole as keyof typeof roleLevels]
    );
  };

  return {
    // 状态
    token,
    userInfo,
    isLoggedIn,

    // 计算属性
    isAdmin,
    isOperator,
    isViewer,

    // 方法
    getToken,
    setToken,
    setUserInfo,
    getUserInfoFromStorage,
    initUserState,
    logout,
    hasPermission,
  };
});
