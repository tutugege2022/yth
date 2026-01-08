import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      title: '登录',
      requiresAuth: false,
    },
  },
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/',
    component: () => import('@/layout/index.vue'),
    children: [
      {
        path: '/home',
        name: 'Home',
        component: () => import('@/views/home/index.vue'),
        meta: {
          title: '首页',
          requiresAuth: true,
        },
      },
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: {
          title: '驾驶舱',
          requiresAuth: true,
        },
      },
      // 资产管理子路由
      {
        path: '/asset/workbench',
        name: 'AssetWorkbench',
        component: () => import('@/views/assetWorkbench/index.vue'),
        meta: {
          title: '资产工作台',
          requiresAuth: true,
        },
      },
      {
        path: '/asset/host-list',
        name: 'HostList',
        component: () => import('@/views/hostList/index.vue'),
        meta: {
          title: '主机列表',
          requiresAuth: true,
        },
      },
      {
        path: '/asset/alert',
        name: 'AssetAlert',
        component: () => import('@/views/assetAlert/index.vue'),
        meta: {
          title: '资产告警',
          requiresAuth: true,
        },
      },
      {
        path: '/asset/alarm-setting',
        name: 'AlarmSetting',
        component: () => import('@/views/alarmSetting/index.vue'),
        meta: {
          title: '告警设置',
          requiresAuth: true,
        },
      },
      // 动环监控子路由
      {
        path: '/dh-monitor/dhMonitor',
        name: 'DhMonitordhMonitor',
        component: () => import('@/views/dhMonitor/index.vue'),
        meta: {
          title: '动环监控',
          requiresAuth: true,
        },
      },
      // 巡检管理子路由
      {
        path: '/inspect-management',
        name: 'InspectManagement',
        component: () => import('@/views/inspectManagement/index.vue'),
        meta: {
          title: '巡检管理',
          requiresAuth: true,
        },
      },
      // 网络拓扑子路由
      {
        path: '/network-topo/network',
        name: 'TopoNetwork',
        component: () => import('@/views/topoNetwork/index.vue'),
        meta: {
          title: '网络拓扑图',
          requiresAuth: true,
        },
      },
    ],
  },
];

export default routes;
