<template>
  <a-layout class="app-layout">
    <!-- 顶部Header -->
    <a-layout-header class="app-header">
      <div class="header-left">
        <div class="logo" @click="goHome">
          <span class="logo-text">{{ $t('common.logo') }}</span>
        </div>
      </div>
      <div class="header-right">
        <!-- 主题切换 -->
        <ThemeToggle />
        <!-- 用户信息下拉菜单 -->
        <a-dropdown placement="bottomRight">
          <a-button type="text" class="user-btn">
            <a-avatar :size="32" class="user-avatar">
              <template #icon>
                <UserOutlined />
              </template>
            </a-avatar>
            <span class="user-name">{{ userName }}</span>
            <span class="dropdown-icon">▼</span>
          </a-button>
          <template #overlay>
            <a-menu @click="handleUserMenuClick">
              <a-menu-item key="profile">
                <UserOutlined />
                个人资料
              </a-menu-item>
              <a-menu-item key="settings">
                <SettingOutlined />
                系统设置
              </a-menu-item>
              <a-menu-divider />
              <a-menu-item key="logout" class="logout-item">
                <LogoutOutlined />
                退出登录
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </a-layout-header>

    <a-layout>
      <!-- 左侧菜单 -->
      <a-layout-sider v-model:collapsed="collapsed" :trigger="null" collapsible class="app-sider">
        <a-menu
          v-model:selectedKeys="selectedKeys"
          v-model:openKeys="openKeys"
          mode="inline"
          :theme="mode === 'dark' ? 'dark' : 'light'"
          class="sidebar-menu"
        >
          <template v-for="menu in menuConfig" :key="menu.key">
            <!-- 有子菜单的情况 -->
            <a-sub-menu v-if="menu.children" :key="menu.key">
              <template #title>
                <span v-if="menu.icon" class="iconfont" :class="menu.icon"></span>
                <span>{{ $t(menu.titleKey) }}</span>
              </template>
              <a-menu-item
                v-for="child in menu.children"
                :key="child.key"
                @click="handleMenuClick(child)"
              >
                <span>{{ $t(child.titleKey) }}</span>
                <a-badge v-if="child.badge" :count="child.badge" :offset="[10, 0]" />
              </a-menu-item>
            </a-sub-menu>

            <!-- 没有子菜单的情况 -->
            <template v-else>
              <a-menu-item :key="menu.key" @click="handleMenuClick(menu)">
                <span v-if="menu.icon" class="iconfont" :class="menu.icon"></span>
                <span>{{ $t(menu.titleKey) }}</span>
                <a-badge v-if="menu.badge" :count="menu.badge" :offset="[10, 0]" />
              </a-menu-item>
            </template>
          </template>
        </a-menu>
      </a-layout-sider>

      <!-- 主内容区域 -->
      <a-layout class="main-content">
        <a-layout-content class="app-content">
          <a-config-provider :theme="fixedAntdTheme">
            <router-view />
          </a-config-provider>
        </a-layout-content>
      </a-layout>
    </a-layout>

    <a-config-provider :theme="fixedAntdTheme">
      <AiAssistant />
    </a-config-provider>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Modal, message } from 'ant-design-vue';
import { UserOutlined, LogoutOutlined, SettingOutlined } from '@ant-design/icons-vue';
import { useUserStore } from '@/store/user';
import { logoutApi } from '@/api/modules/auth';
import { menuConfig } from './config/menu';
import AiAssistant from '@/components/AiAssistant/index.vue';
import ThemeToggle from '@/components/ThemeToggle/index.vue';
import { useThemeStore } from '@/store/theme';
import { lightTheme } from '@/config/theme';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const themeStore = useThemeStore();
const mode = computed(() => themeStore.mode);
const fixedAntdTheme = lightTheme; // 内容区域固定使用 AntD 浅色主题

// 菜单折叠状态
const collapsed = ref(false);

// 选中的菜单项
const selectedKeys = ref<string[]>([]);

// 展开的子菜单
const openKeys = ref<string[]>([]);

// 计算属性：获取用户信息
const userInfo = computed(() => userStore.userInfo);
const userName = computed(() => userInfo.value?.name || userInfo.value?.username || '用户');

// 处理菜单点击
const handleMenuClick = (menu: any) => {
  if (menu.path) {
    router.push(menu.path);
  }
};

// 跳转到首页
const goHome = () => {
  router.push('/dashboard');
};

// 退出登录
const handleLogout = () => {
  Modal.confirm({
    title: '确认退出',
    content: '您确定要退出登录吗？',
    okText: '确认',
    cancelText: '取消',
    onOk: async () => {
      try {
        // 调用退出登录API
        await logoutApi();

        // 清除用户状态
        userStore.logout();

        message.success('退出登录成功');

        // 跳转到登录页
        router.push('/login');
      } catch (error) {
        console.error('退出登录失败:', error);
        // 即使API调用失败，也要清除本地状态
        userStore.logout();
        router.push('/login');
      }
    },
  });
};

// 处理用户菜单点击
const handleUserMenuClick = ({ key }: { key: string }) => {
  switch (key) {
    case 'profile':
      // 跳转到个人资料页面（如果有的话）
      message.info('个人资料功能待开发');
      break;
    case 'settings':
      // 跳转到设置页面（如果有的话）
      message.info('设置功能待开发');
      break;
    case 'logout':
      handleLogout();
      break;
  }
};

// 监听主题变更事件
onMounted(() => {
  window.addEventListener('theme-change', (event: any) => {
    console.log('主题已切换:', event.detail.theme);
    // 这里可以添加主题切换后的逻辑
  });
});

// 根据当前路由设置菜单选中/展开状态，确保刷新后不丢失
const updateMenuByRoute = () => {
  const currentPath = route.path;

  let nextSelectedKey: string | null = null;
  let nextOpenKey: string | null = null;

  const travel = (items: typeof menuConfig, parentKey: string | null): boolean => {
    for (const item of items) {
      // 命中规则：完全匹配或作为前缀（便于带子路由的场景）
      if (item.path && (item.path === currentPath || currentPath.startsWith(item.path + '/'))) {
        nextSelectedKey = item.key;
        nextOpenKey = parentKey;
        return true;
      }
      if (item.children && item.children.length) {
        if (travel(item.children, item.key)) return true;
      }
    }
    return false;
  };

  travel(menuConfig, null);

  selectedKeys.value = nextSelectedKey ? [nextSelectedKey] : [];
  openKeys.value = nextOpenKey ? [nextOpenKey] : [];
};

// 首次与路由变更时同步
watch(
  () => route.path,
  () => updateMenuByRoute(),
  { immediate: true },
);
</script>

<style scoped lang="less">
// 使用主题样式类，具体样式在 theme.less 中定义
</style>

<style lang="less">
// 为菜单图标添加样式
.app-layout {
  // 内容区域统一使用浅色背景（提升可读性）
  .app-content {
    background: var(--content-surface-bg);
  }

  // 头部右侧用户菜单样式
  .app-header {
    .header-right {
      display: flex;
      align-items: center;
      gap: 16px;

      .user-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        border-radius: 6px;
        transition: all 0.3s ease;
        color: currentColor;
        border: 1px solid transparent;

        &:hover {
          background-color: var(--color-bg-light);
          border-color: var(--color-border);
          color: var(--color-text);
        }

        .user-avatar {
          background: linear-gradient(
            135deg,
            var(--color-primary) 0%,
            var(--color-primary-hover) 100%
          );
          border: 2px solid var(--color-border);
        }

        .user-name {
          font-size: 14px;
          font-weight: 500;
          max-width: 120px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .dropdown-icon {
          font-size: 10px;
          opacity: 0.7;
          transition: transform 0.3s ease;
        }
      }

      // 用户下拉菜单样式
      :deep(.ant-dropdown-menu) {
        border-radius: 8px;
        box-shadow: var(--shadow-base);
        border: 1px solid var(--color-border);
        padding: 8px 0;

        .ant-menu-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          margin: 2px 0;
          border-radius: 4px;
          transition: all 0.2s ease;

          &:hover {
            background-color: var(--color-bg-base);
          }

          .anticon {
            font-size: 14px;
            color: var(--color-text-secondary);
          }

          &.logout-item {
            color: var(--color-error);

            &:hover {
              background-color: var(--color-bg-base);
            }

            .anticon {
              color: var(--color-error);
            }
          }
        }

        .ant-menu-item-divider {
          margin: 8px 0;
          background-color: var(--color-border-split);
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .app-layout {
    .app-header {
      .header-right {
        .user-btn {
          padding: 6px 8px;

          .user-name {
            display: none;
          }

          .dropdown-icon {
            margin-left: 4px;
          }
        }
      }
    }
  }
}
</style>
