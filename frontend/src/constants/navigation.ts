import { ROUTES } from './routes';
import { AppRole, type AppRoleName, type NavGroupId } from './roles';

export type NavIconKey =
  | 'dashboard'
  | 'crm'
  | 'pm'
  | 'hr'
  | 'finance'
  | 'helpdesk'
  | 'assets'
  | 'documents'
  | 'reports'
  | 'admin'
  | 'me'
  | 'portal';

export interface NavItem {
  label: string;
  path: string;
  /** If set, item is shown only for these roles. If omitted, all roles with the group see it. */
  roles?: readonly AppRoleName[];
}

export interface NavGroup {
  id: NavGroupId;
  label: string;
  icon: NavIconKey;
  items: NavItem[];
}

export function navItemVisibleToRole(item: NavItem, role: AppRoleName): boolean {
  if (!item.roles || item.roles.length === 0) {
    return true;
  }
  return item.roles.includes(role);
}

export const NAVIGATION: NavGroup[] = [
  {
    id: 'dashboard',
    label: 'Overview',
    icon: 'dashboard',
    items: [{ label: 'Dashboard', path: ROUTES.DASHBOARD }],
  },
  {
    id: 'crm',
    label: 'CRM / Sales',
    icon: 'crm',
    items: [
      { label: 'Leads', path: ROUTES.CRM_LEADS },
      { label: 'Customers', path: ROUTES.CRM_CUSTOMERS },
      { label: 'Opportunities', path: ROUTES.CRM_OPPORTUNITIES },
      { label: 'Follow-ups', path: ROUTES.CRM_FOLLOW_UPS },
      { label: 'Quotations', path: ROUTES.CRM_QUOTATIONS },
      { label: 'Sales pipeline', path: ROUTES.CRM_PIPELINE },
      { label: 'Sales reports', path: ROUTES.CRM_REPORTS },
    ],
  },
  {
    id: 'pm',
    label: 'Project Management',
    icon: 'pm',
    items: [
      { label: 'Projects', path: ROUTES.PM_PROJECTS },
      { label: 'Tasks', path: ROUTES.PM_TASKS },
      { label: 'Task assignments', path: ROUTES.PM_ASSIGNMENTS },
      { label: 'Milestones', path: ROUTES.PM_MILESTONES },
      { label: 'Project reports', path: ROUTES.PM_REPORTS },
    ],
  },
  {
    id: 'hr',
    label: 'HR & Payroll',
    icon: 'hr',
    items: [
      { label: 'Employees', path: ROUTES.HR_EMPLOYEES },
      { label: 'Departments', path: ROUTES.HR_DEPARTMENTS },
      { label: 'Attendance', path: ROUTES.HR_ATTENDANCE },
      { label: 'Leave', path: ROUTES.HR_LEAVE },
      { label: 'Payroll', path: ROUTES.HR_PAYROLL },
      { label: 'Salary slips', path: ROUTES.HR_SALARY_SLIPS },
      { label: 'Recruitment', path: ROUTES.HR_RECRUITMENT },
      { label: 'HR reports', path: ROUTES.HR_REPORTS },
    ],
  },
  {
    id: 'finance',
    label: 'Finance & Accounts',
    icon: 'finance',
    items: [
      { label: 'Chart of accounts', path: ROUTES.FIN_ACCOUNTS },
      { label: 'Sales invoices', path: ROUTES.FIN_INVOICES },
      { label: 'Purchases', path: ROUTES.FIN_PURCHASES },
      { label: 'Vendors', path: ROUTES.FIN_VENDORS },
      { label: 'Payments & receipts', path: ROUTES.FIN_PAYMENTS },
      { label: 'Expenses', path: ROUTES.FIN_EXPENSES },
      { label: 'Banking', path: ROUTES.FIN_BANKING },
      { label: 'Financial reports', path: ROUTES.FIN_REPORTS },
    ],
  },
  {
    id: 'helpdesk',
    label: 'Helpdesk / Support',
    icon: 'helpdesk',
    items: [
      { label: 'Tickets', path: ROUTES.HD_TICKETS },
      { label: 'Assignments', path: ROUTES.HD_ASSIGNMENTS },
    ],
  },
  {
    id: 'assets',
    label: 'Asset Management',
    icon: 'assets',
    items: [
      { label: 'Assets', path: ROUTES.AM_ASSETS },
      { label: 'Assignments', path: ROUTES.AM_ASSIGNMENTS },
      { label: 'Maintenance', path: ROUTES.AM_MAINTENANCE },
      { label: 'Warranty', path: ROUTES.AM_WARRANTY },
      { label: 'Licenses', path: ROUTES.AM_LICENSES },
    ],
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: 'documents',
    items: [
      {
        label: 'Contracts',
        path: ROUTES.DOC_CONTRACTS,
        roles: [AppRole.SUPER_ADMIN, AppRole.ADMIN],
      },
      {
        label: 'Offers / proposals',
        path: ROUTES.DOC_OFFERS,
        roles: [AppRole.SUPER_ADMIN, AppRole.ADMIN],
      },
    ],
  },
  {
    id: 'reports',
    label: 'Reports & Dashboards',
    icon: 'reports',
    items: [
      { label: 'Sales dashboard', path: ROUTES.REPORTS_SALES },
      { label: 'Project dashboard', path: ROUTES.REPORTS_PROJECTS },
      { label: 'HR dashboard', path: ROUTES.REPORTS_HR },
      { label: 'Finance dashboard', path: ROUTES.REPORTS_FINANCE },
      { label: 'Custom reports', path: ROUTES.REPORTS_CUSTOM },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    icon: 'admin',
    items: [
      { label: 'Users', path: ROUTES.ADMIN_USERS },
      { label: 'Roles & permissions', path: ROUTES.ADMIN_ROLES },
      { label: 'Workflows', path: ROUTES.ADMIN_WORKFLOWS },
      { label: 'Custom fields', path: ROUTES.ADMIN_FIELDS },
      { label: 'Integrations', path: ROUTES.ADMIN_INTEGRATIONS },
      { label: 'System settings', path: ROUTES.ADMIN_SETTINGS },
      { label: 'Audit logs', path: ROUTES.ADMIN_AUDIT },
    ],
  },
  {
    id: 'me',
    label: 'My workspace',
    icon: 'me',
    items: [
      { label: 'My tasks', path: ROUTES.MY_TASKS },
      { label: 'My timesheets', path: ROUTES.MY_TIMESHEETS },
      {
        label: 'Team Timesheet',
        path: ROUTES.MY_TEAM_TIMESHEET,
        roles: [AppRole.PROJECT_MANAGER],
      },
      {
        label: 'Timesheet approvals',
        path: ROUTES.MY_TIMESHEET_APPROVALS,
        roles: [AppRole.SUPER_ADMIN, AppRole.ADMIN],
      },
      { label: 'Leave requests', path: ROUTES.MY_LEAVE },
      { label: 'Profile', path: ROUTES.PROFILE },
    ],
  },
];

export const PORTAL_NAV: NavItem[] = [
  { label: 'Overview', path: ROUTES.PORTAL },
  { label: 'Tickets', path: ROUTES.PORTAL_TICKETS },
  { label: 'Invoices', path: ROUTES.PORTAL_INVOICES },
  { label: 'Project status', path: ROUTES.PORTAL_PROJECTS },
];

export function findNavGroupByPath(pathname: string): NavGroup | undefined {
  return NAVIGATION.find((group) =>
    group.items.some((item) => pathname === item.path || pathname.startsWith(`${item.path}/`)),
  );
}
