export const AppRole = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  SALES_MANAGER: 'SALES_MANAGER',
  SALES_EXECUTIVE: 'SALES_EXECUTIVE',
  HR_MANAGER: 'HR_MANAGER',
  RECRUITER: 'RECRUITER',
  PROJECT_MANAGER: 'PROJECT_MANAGER',
  FINANCE_MANAGER: 'FINANCE_MANAGER',
  SUPPORT_AGENT: 'SUPPORT_AGENT',
  EMPLOYEE: 'EMPLOYEE',
  CLIENT: 'CLIENT',
} as const;

export type AppRoleName = (typeof AppRole)[keyof typeof AppRole];

export const ROLE_LABELS: Record<AppRoleName, string> = {
  SUPER_ADMIN: 'CEO / Super Admin',
  ADMIN: 'Admin',
  SALES_MANAGER: 'Sales Manager',
  SALES_EXECUTIVE: 'Sales Executive',
  HR_MANAGER: 'HR Manager',
  RECRUITER: 'Recruiter',
  PROJECT_MANAGER: 'Project Manager / Team Lead',
  FINANCE_MANAGER: 'Finance Manager',
  SUPPORT_AGENT: 'Support / SOC',
  EMPLOYEE: 'Employee',
  CLIENT: 'Client',
};

export const NAV_GROUPS = {
  dashboard: 'dashboard',
  crm: 'crm',
  pm: 'pm',
  hr: 'hr',
  finance: 'finance',
  helpdesk: 'helpdesk',
  assets: 'assets',
  documents: 'documents',
  reports: 'reports',
  admin: 'admin',
  me: 'me',
  portal: 'portal',
} as const;

export type NavGroupId = (typeof NAV_GROUPS)[keyof typeof NAV_GROUPS];

const INTERNAL_GROUPS: NavGroupId[] = [
  'dashboard',
  'crm',
  'pm',
  'hr',
  'finance',
  'helpdesk',
  'assets',
  'documents',
  'reports',
  'admin',
  'me',
];

export const ROLE_GROUPS: Record<AppRoleName, NavGroupId[]> = {
  SUPER_ADMIN: [...INTERNAL_GROUPS, 'portal'],
  ADMIN: [...INTERNAL_GROUPS, 'portal'],
  SALES_MANAGER: ['dashboard', 'crm', 'documents', 'reports', 'me'],
  SALES_EXECUTIVE: ['dashboard', 'crm', 'me'],
  HR_MANAGER: ['dashboard', 'hr', 'documents', 'reports', 'me'],
  RECRUITER: ['dashboard', 'hr', 'me'],
  PROJECT_MANAGER: ['dashboard', 'pm', 'documents', 'reports', 'me'],
  FINANCE_MANAGER: ['dashboard', 'finance', 'documents', 'reports', 'me'],
  SUPPORT_AGENT: ['dashboard', 'helpdesk', 'documents', 'me'],
  EMPLOYEE: ['dashboard', 'me', 'documents', 'helpdesk'],
  CLIENT: ['portal'],
};

export function isAppRole(value: string | undefined): value is AppRoleName {
  return Boolean(value && value in ROLE_LABELS);
}

export function normalizeRole(value: string | undefined): AppRoleName {
  if (isAppRole(value)) {
    return value;
  }
  return AppRole.EMPLOYEE;
}

export function canAccessGroup(role: AppRoleName, group: NavGroupId): boolean {
  return ROLE_GROUPS[role].includes(group);
}
