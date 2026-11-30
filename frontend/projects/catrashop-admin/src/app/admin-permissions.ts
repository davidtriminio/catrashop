import type { IconName } from './ui/icon';

/** Permission strings the admin console gates on (mirror of the backend module permissions). */
export const PERMISSIONS = {
  catalog: 'catalog.products.manage',
  inventory: 'inventory.manage',
  ordersRead: 'orders.read_all',
  ordersManage: 'orders.manage',
  promotions: 'promotions.manage',
  notifications: 'notifications.manage',
} as const;

export type NavGroup = 'sales' | 'catalog' | 'logistics' | 'system';
export interface NavItem { labelKey: string; path: string; icon: IconName; permission?: string; group?: NavGroup; }

/** Sidebar section order. Items without a group (the dashboard) sit above all of them. */
export const NAV_GROUPS: NavGroup[] = ['sales', 'catalog', 'logistics', 'system'];

export const ADMIN_NAV: NavItem[] = [
  { labelKey: 'admin.nav.dashboard', path: '/dashboard', icon: 'dashboard' },
  { labelKey: 'admin.nav.orders', path: '/orders', icon: 'bag', permission: PERMISSIONS.ordersRead, group: 'sales' },
  { labelKey: 'admin.nav.payments', path: '/payments', icon: 'card', permission: PERMISSIONS.ordersManage, group: 'sales' },
  { labelKey: 'admin.nav.catalog', path: '/catalog', icon: 'package', permission: PERMISSIONS.catalog, group: 'catalog' },
  { labelKey: 'admin.nav.inventory', path: '/inventory', icon: 'warehouse', permission: PERMISSIONS.inventory, group: 'catalog' },
  { labelKey: 'admin.nav.promotions', path: '/promotions', icon: 'tag', permission: PERMISSIONS.promotions, group: 'catalog' },
  { labelKey: 'admin.nav.shipping', path: '/shipping', icon: 'truck', permission: PERMISSIONS.ordersManage, group: 'logistics' },
  { labelKey: 'admin.nav.notifications', path: '/notifications', icon: 'bell', permission: PERMISSIONS.notifications, group: 'system' },
];
