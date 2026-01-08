export interface MenuItem {
  key: string;
  titleKey: string; // 使用多语言key
  icon?: string;
  path?: string;
  badge?: number;
  children?: MenuItem[];
}

export const menuConfig: MenuItem[] = [
  {
    key: 'dashboard',
    titleKey: 'menu.dashboard',
    icon: 'icon-jiankongjiashicang',
    path: '/dashboard',
    // badge: 10,
  },
  {
    key: 'asset-management',
    titleKey: 'menu.assetManagement',
    icon: 'icon-zichanguanliBIM',
    children: [
      {
        key: 'asset-workbench',
        titleKey: 'menu.assetWorkbench',
        path: '/asset/workbench',
      },
      {
        key: 'host-list',
        titleKey: 'menu.hostList',
        path: '/asset/host-list',
      },
      {
        key: 'asset-alert',
        titleKey: 'menu.assetAlert',
        path: '/asset/alert',
      },
      {
        key: 'alarm-setting',
        titleKey: 'menu.alarmSetting',
        path: '/asset/alarm-setting',
      },
    ],
  },
  {
    key: 'dh-monitor',
    titleKey: 'menu.dhMonitor',
    icon: 'icon-activationlayer',
    path: '/dh-monitor/dhMonitor',
  },
  {
    key: 'inspect-management',
    titleKey: 'menu.inspectManagement',
    icon: 'icon-xunjianguanli',
    path: '/inspect-management',
  },
  {
    key: 'topo-network',
    titleKey: 'menu.topoNetwork',
    icon: 'icon-wangluotuoputu-',
    path: '/network-topo/network',
  },
];
