export interface NavItem {
  readonly path: string;
  readonly label: string;
  readonly exact?: boolean;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Overview', exact: true },
  { path: '/teams', label: 'Teams' },
  { path: '/users', label: 'Users' },
  { path: '/projects', label: 'Projects' },
  { path: '/tasks', label: 'Tasks' },
  { path: '/runtime', label: 'Runtime' }
];
