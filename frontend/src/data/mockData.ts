import { ROUTES } from '../constants/routes';
import { BDE, CEO, COMPANY_EMPLOYEES, HR_EXEC, SOC_ANALYST, TEAM_LEAD } from './companyEmployees';

export interface TableRow {
  id: string;
  [key: string]: string | number;
}

export interface NotificationItem {
  id: string;
  type: 'email' | 'reminder' | 'sla' | 'task';
  title: string;
  body: string;
  time: string;
  unread: boolean;
  path: string;
}

export interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  path: string;
  module: string;
}

export interface GanttTask {
  id: string;
  name: string;
  project: string;
  startWeek: number;
  duration: number;
  progress: number;
}

export interface KbArticle {
  id: string;
  title: string;
  category: string;
  updated: string;
  views: number;
  body: string;
}

export interface AccountNode {
  code: string;
  name: string;
  type: string;
  children?: AccountNode[];
}

export const MOCK_LEADS: TableRow[] = [
  {
    id: 'LD-1041',
    name: 'Priya Sharma',
    company: 'Apex Retail',
    source: 'Website',
    owner: 'Pooja Reddy',
    status: 'NEW',
    value: '₹4.2L',
  },
  {
    id: 'LD-1042',
    name: 'Daniel Cole',
    company: 'Northwind Labs',
    source: 'Referral',
    owner: 'Pooja Reddy',
    status: 'CONTACTED',
    value: '₹9.8L',
  },
  {
    id: 'LD-1043',
    name: 'Meera Iyer',
    company: 'Helios Hospitals',
    source: 'Event',
    owner: 'Pooja Reddy',
    status: 'QUALIFIED',
    value: '₹18.0L',
  },
  {
    id: 'LD-1044',
    name: 'Omar Haddad',
    company: 'Cedar Logistics',
    source: 'LinkedIn',
    owner: 'Pooja Reddy',
    status: 'CONVERTED',
    value: '₹6.5L',
  },
  {
    id: 'LD-1045',
    name: 'Liam Brooks',
    company: 'Orbit Fintech',
    source: 'Cold call',
    owner: 'Pooja Reddy',
    status: 'LOST',
    value: '₹3.1L',
  },
];

export const MOCK_CUSTOMERS: TableRow[] = [
  {
    id: 'CU-201',
    name: 'Helios Hospitals',
    industry: 'Healthcare',
    owner: 'Pooja Reddy',
    status: 'ACTIVE',
    city: 'Hyderabad',
    arr: '₹42L',
  },
  {
    id: 'CU-202',
    name: 'Cedar Logistics',
    industry: 'Logistics',
    owner: 'Pooja Reddy',
    status: 'ACTIVE',
    city: 'Chennai',
    arr: '₹21L',
  },
  {
    id: 'CU-203',
    name: 'Orbit Fintech',
    industry: 'BFSI',
    owner: 'Pooja Reddy',
    status: 'INACTIVE',
    city: 'Bengaluru',
    arr: '₹8L',
  },
  {
    id: 'CU-204',
    name: 'Nimbus Edu',
    industry: 'Education',
    owner: 'Pooja Reddy',
    status: 'ACTIVE',
    city: 'Pune',
    arr: '₹15L',
  },
];

export const MOCK_OPPORTUNITIES: TableRow[] = [
  {
    id: 'OP-88',
    name: 'EHR integration',
    customer: 'Helios Hospitals',
    stage: 'PROPOSAL',
    amount: '₹18.0L',
    close: '2026-09-12',
    owner: 'Pooja Reddy',
  },
  {
    id: 'OP-89',
    name: 'TMS rollout',
    customer: 'Cedar Logistics',
    stage: 'NEGOTIATION',
    amount: '₹12.4L',
    close: '2026-09-30',
    owner: 'Pooja Reddy',
  },
  {
    id: 'OP-90',
    name: 'LMS support',
    customer: 'Nimbus Edu',
    stage: 'QUALIFIED',
    amount: '₹6.8L',
    close: '2026-10-18',
    owner: 'Pooja Reddy',
  },
  {
    id: 'OP-91',
    name: 'Core banking APIs',
    customer: 'Orbit Fintech',
    stage: 'WON',
    amount: '₹9.1L',
    close: '2026-08-04',
    owner: 'Pooja Reddy',
  },
  {
    id: 'OP-92',
    name: 'Retail POS',
    customer: 'Apex Retail',
    stage: 'NEW',
    amount: '₹4.2L',
    close: '2026-11-02',
    owner: 'Pooja Reddy',
  },
];

export const MOCK_FOLLOW_UPS: TableRow[] = [
  {
    id: 'FU-11',
    subject: 'Demo recap call',
    related: 'Helios Hospitals',
    type: 'CALL',
    due: '2026-08-25',
    owner: 'Pooja Reddy',
    status: 'PENDING',
  },
  {
    id: 'FU-12',
    subject: 'Send revised quote',
    related: 'Cedar Logistics',
    type: 'EMAIL',
    due: '2026-08-26',
    owner: 'Pooja Reddy',
    status: 'PENDING',
  },
  {
    id: 'FU-13',
    subject: 'Onsite workshop',
    related: 'Nimbus Edu',
    type: 'MEETING',
    due: '2026-08-28',
    owner: 'Pooja Reddy',
    status: 'COMPLETED',
  },
];

export const MOCK_QUOTATIONS: TableRow[] = [
  {
    id: 'QT-2081',
    customer: 'Helios Hospitals',
    amount: '₹18.0L',
    valid: '2026-09-15',
    owner: 'Pooja Reddy',
    status: 'SENT',
  },
  {
    id: 'QT-2082',
    customer: 'Cedar Logistics',
    amount: '₹12.4L',
    valid: '2026-09-20',
    owner: 'Pooja Reddy',
    status: 'DRAFT',
  },
  {
    id: 'QT-2083',
    customer: 'Orbit Fintech',
    amount: '₹9.1L',
    valid: '2026-07-30',
    owner: 'Pooja Reddy',
    status: 'ACCEPTED',
  },
  {
    id: 'QT-2084',
    customer: 'Apex Retail',
    amount: '₹4.2L',
    valid: '2026-08-01',
    owner: 'Pooja Reddy',
    status: 'EXPIRED',
  },
];

export const MOCK_PROJECTS: TableRow[] = [
  {
    id: 'PR-31',
    name: 'Helios EHR Phase 2',
    customer: 'Helios Hospitals',
    manager: 'Kareti Sravani',
    status: 'IN_PROGRESS',
    health: 'On track',
    end: '2026-11-30',
  },
  {
    id: 'PR-32',
    name: 'Cedar TMS',
    customer: 'Cedar Logistics',
    manager: 'Kareti Sravani',
    status: 'ON_HOLD',
    health: 'At risk',
    end: '2026-10-12',
  },
  {
    id: 'PR-33',
    name: 'Nimbus LMS',
    customer: 'Nimbus Edu',
    manager: 'Kareti Sravani',
    status: 'PLANNING',
    health: 'On track',
    end: '2027-01-15',
  },
  {
    id: 'PR-34',
    name: 'Orbit API Platform',
    customer: 'Orbit Fintech',
    manager: 'Kareti Sravani',
    status: 'COMPLETED',
    health: 'Closed',
    end: '2026-08-04',
  },
];

export const MOCK_TASKS: TableRow[] = [
  {
    id: 'TS-501',
    title: 'HL7 mapping',
    project: 'Helios EHR Phase 2',
    assignee: 'Shriya Gunda',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    due: '2026-08-29',
  },
  {
    id: 'TS-502',
    title: 'Route optimizer spike',
    project: 'Cedar TMS',
    assignee: 'Indurthi Venkata Subbarao',
    priority: 'URGENT',
    status: 'TODO',
    due: '2026-08-26',
  },
  {
    id: 'TS-503',
    title: 'Course import template',
    project: 'Nimbus LMS',
    assignee: 'Shriya Gunda',
    priority: 'MEDIUM',
    status: 'TODO',
    due: '2026-09-04',
  },
  {
    id: 'TS-504',
    title: 'UAT sign-off',
    project: 'Orbit API Platform',
    assignee: 'Indurthi Venkata Subbarao',
    priority: 'LOW',
    status: 'COMPLETED',
    due: '2026-08-03',
  },
];

export const MOCK_ASSIGNMENTS: TableRow[] = [
  {
    id: 'TA-1',
    task: 'HL7 mapping',
    assignee: 'Shriya Gunda',
    role: 'Backend',
    allocated: '32h',
    week: 'W35',
  },
  {
    id: 'TA-2',
    task: 'Route optimizer spike',
    assignee: 'Indurthi Venkata Subbarao',
    role: 'Frontend',
    allocated: '16h',
    week: 'W35',
  },
  {
    id: 'TA-3',
    task: 'Course import template',
    assignee: 'Pathi Sowmya',
    role: 'QA',
    allocated: '12h',
    week: 'W36',
  },
];

export const MOCK_TIMESHEETS: TableRow[] = [
  {
    id: 'TM-70',
    employee: 'Shriya Gunda',
    project: 'Helios EHR Phase 2',
    date: '2026-08-24',
    hours: 8,
    status: 'SUBMITTED',
  },
  {
    id: 'TM-71',
    employee: 'Indurthi Venkata Subbarao',
    project: 'Cedar TMS',
    date: '2026-08-24',
    hours: 7.5,
    status: 'APPROVED',
  },
  {
    id: 'TM-72',
    employee: 'Pathi Sowmya',
    project: 'Nimbus LMS',
    date: '2026-08-24',
    hours: 6,
    status: 'DRAFT',
  },
];

export const MOCK_MILESTONES: TableRow[] = [
  {
    id: 'MS-9',
    name: 'Data migration',
    project: 'Helios EHR Phase 2',
    due: '2026-09-15',
    status: 'IN_PROGRESS',
  },
  {
    id: 'MS-10',
    name: 'Pilot go-live',
    project: 'Cedar TMS',
    due: '2026-09-01',
    status: 'DELAYED',
  },
  {
    id: 'MS-11',
    name: 'Content freeze',
    project: 'Nimbus LMS',
    due: '2026-10-01',
    status: 'PENDING',
  },
  {
    id: 'MS-12',
    name: 'Production cutover',
    project: 'Orbit API Platform',
    due: '2026-08-01',
    status: 'COMPLETED',
  },
];

export const MOCK_EMPLOYEES: TableRow[] = COMPANY_EMPLOYEES.map((employee) => ({
  id: employee.id,
  name: employee.name,
  department: employee.department,
  designation: employee.designation,
  phone: employee.phone,
  role: employee.roleLabel,
  status: employee.status,
}));

export const MOCK_DEPARTMENTS: TableRow[] = [
  {
    id: 'DEP-1',
    name: 'Leadership',
    head: CEO.name,
    members: 1,
    budget: '—',
  },
  {
    id: 'DEP-2',
    name: 'Engineering',
    head: TEAM_LEAD.name,
    members: 6,
    budget: '₹48L',
  },
  {
    id: 'DEP-3',
    name: 'Sales',
    head: BDE.name,
    members: 1,
    budget: '₹18L',
  },
  {
    id: 'DEP-4',
    name: 'HR',
    head: HR_EXEC.name,
    members: 1,
    budget: '₹12L',
  },
  {
    id: 'DEP-5',
    name: 'Security',
    head: SOC_ANALYST.name,
    members: 1,
    budget: '₹10L',
  },
];

export const MOCK_ATTENDANCE: TableRow[] = [
  {
    id: 'AT-1',
    employee: 'Shriya Gunda',
    date: '2026-08-25',
    in: '09:12',
    out: '18:40',
    status: 'PRESENT',
  },
  {
    id: 'AT-2',
    employee: 'Indurthi Venkata Subbarao',
    date: '2026-08-25',
    in: '09:04',
    out: '18:10',
    status: 'PRESENT',
  },
  {
    id: 'AT-3',
    employee: 'Sailaja Mende',
    date: '2026-08-25',
    in: '09:20',
    out: '18:25',
    status: 'PRESENT',
  },
  {
    id: 'AT-4',
    employee: TEAM_LEAD.name,
    date: '2026-08-25',
    in: '09:00',
    out: '19:05',
    status: 'PRESENT',
  },
];

export const MOCK_LEAVE: TableRow[] = [
  {
    id: 'LV-21',
    employee: 'Pathi Sowmya',
    type: 'Casual',
    from: '2026-08-25',
    to: '2026-08-26',
    status: 'APPROVED',
  },
  {
    id: 'LV-22',
    employee: 'Yeredla Harish Reddy',
    type: 'Earned',
    from: '2026-09-04',
    to: '2026-09-05',
    status: 'PENDING',
  },
  {
    id: 'LV-23',
    employee: 'Shriya Gunda',
    type: 'Sick',
    from: '2026-08-10',
    to: '2026-08-11',
    status: 'APPROVED',
  },
];

export const MOCK_PAYROLL: TableRow[] = [
  {
    id: 'PY-08',
    period: 'August 2026',
    employees: COMPANY_EMPLOYEES.length,
    gross: '₹18.4L',
    net: '₹15.2L',
    status: 'PROCESSING',
  },
  {
    id: 'PY-07',
    period: 'July 2026',
    employees: COMPANY_EMPLOYEES.length,
    gross: '₹18.1L',
    net: '₹14.9L',
    status: 'PAID',
  },
];

export const MOCK_SALARY_SLIPS: TableRow[] = [
  {
    id: 'SS-006-08',
    employee: 'Shriya Gunda',
    period: 'August 2026',
    net: '₹72,000',
    status: 'GENERATED',
  },
  {
    id: 'SS-008-08',
    employee: 'Indurthi Venkata Subbarao',
    period: 'August 2026',
    net: '₹68,000',
    status: 'GENERATED',
  },
];

export const MOCK_RECRUITMENT: TableRow[] = [
  {
    id: 'JB-44',
    title: 'React Engineer',
    department: 'Engineering',
    openings: 2,
    status: 'OPEN',
    applicants: 38,
  },
  {
    id: 'JB-45',
    title: 'HR Generalist',
    department: 'HR',
    openings: 1,
    status: 'ON_HOLD',
    applicants: 14,
  },
  {
    id: 'JB-46',
    title: 'Finance Analyst',
    department: 'Finance',
    openings: 1,
    status: 'CLOSED',
    applicants: 22,
  },
];

export const MOCK_INVOICES: TableRow[] = [
  {
    id: 'INV-331',
    customer: 'Helios Hospitals',
    amount: '₹7.5L',
    due: '2026-09-05',
    status: 'SENT',
  },
  {
    id: 'INV-332',
    customer: 'Cedar Logistics',
    amount: '₹3.2L',
    due: '2026-08-20',
    status: 'OVERDUE',
  },
  { id: 'INV-333', customer: 'Orbit Fintech', amount: '₹9.1L', due: '2026-08-10', status: 'PAID' },
];

export const MOCK_VENDORS: TableRow[] = [
  {
    id: 'VEN-1',
    name: 'Cloudflare',
    email: 'billing@cloudflare.com',
    phone: '',
    status: 'ACTIVE',
  },
  {
    id: 'VEN-2',
    name: 'Dell',
    email: 'enterprise@dell.com',
    phone: '',
    status: 'ACTIVE',
  },
  {
    id: 'VEN-3',
    name: 'Fortinet',
    email: '',
    phone: '',
    status: 'ACTIVE',
  },
];

export const MOCK_PURCHASES: TableRow[] = [
  {
    id: 'PO-18',
    vendor: 'Cloudflare',
    item: 'Enterprise CDN',
    amount: '₹2.4L',
    status: 'APPROVED',
  },
  { id: 'PO-19', vendor: 'Dell', item: 'Latitude laptops x8', amount: '₹7.2L', status: 'PENDING_APPROVAL' },
];

export const MOCK_PAYMENTS: TableRow[] = [
  {
    id: 'PM-90',
    party: 'Helios Hospitals',
    type: 'Receipt',
    method: 'BANK_TRANSFER',
    amount: '₹4.0L',
    status: 'COMPLETED',
  },
  {
    id: 'PM-91',
    party: 'Dell',
    type: 'Payment',
    method: 'UPI',
    amount: '₹7.2L',
    status: 'PENDING',
  },
  {
    id: 'PM-92',
    party: 'Cedar Logistics',
    type: 'Receipt',
    method: 'CHEQUE',
    amount: '₹1.1L',
    status: 'FAILED',
  },
];

export const MOCK_EXPENSES: TableRow[] = [
  {
    id: 'EX-55',
    category: 'Travel',
    submittedBy: 'Kareti Sravani',
    amount: '₹18,400',
    status: 'APPROVED',
  },
  {
    id: 'EX-56',
    category: 'Software',
    submittedBy: 'Kareti Sravani',
    amount: '₹42,000',
    status: 'SUBMITTED',
  },
];

export const MOCK_BANKING: TableRow[] = [
  {
    id: 'BK-1',
    account: 'HDFC Current ****4521',
    type: 'Operating',
    balance: '₹86.4L',
    status: 'ACTIVE',
  },
  {
    id: 'BK-2',
    account: 'ICICI Salary ****8890',
    type: 'Payroll',
    balance: '₹21.0L',
    status: 'ACTIVE',
  },
];

export const MOCK_TICKETS: TableRow[] = [
  {
    id: 'HD-1042',
    subject: 'VPN timeout in Hyderabad office',
    createdBy: 'Saisri Siriveri',
    project: 'Helios EHR rollout',
    priority: 'HIGH',
    sla: '75%',
    status: 'OPEN',
    agent: 'Kareti Sravani',
  },
  {
    id: 'HD-1043',
    subject: 'Invoice PDF missing tax',
    createdBy: 'Saisri Siriveri',
    project: 'Cedar logistics portal',
    priority: 'MEDIUM',
    sla: '50%',
    status: 'IN_PROGRESS',
    agent: 'Kareti Sravani',
  },
  {
    id: 'HD-1044',
    subject: 'Add SSO for LMS',
    createdBy: 'Saisri Siriveri',
    project: 'Nimbus LMS',
    priority: 'LOW',
    sla: '25%',
    status: 'OPEN',
    agent: 'Kareti Sravani',
  },
];

export const MOCK_TICKET_ASSIGNMENTS: TableRow[] = [
  {
    id: 'HA-1',
    ticket: 'HD-1042',
    createdBy: 'Saisri Siriveri',
    assignedTo: 'Shriya Gunda',
    employee: 'Shriya Gunda',
    agent: 'Kareti Sravani',
    description: 'Network timeout in Hyderabad office VPN',
    assignedDate: '2026-08-25',
  },
  {
    id: 'HA-2',
    ticket: 'HD-1043',
    createdBy: 'Saisri Siriveri',
    assignedTo: 'Indurthi Venkata Subbarao',
    employee: 'Indurthi Venkata Subbarao',
    agent: 'Kareti Sravani',
    description: 'Invoice PDF tax line missing',
    assignedDate: '2026-08-24',
  },
];

export const MOCK_SLA: TableRow[] = [
  {
    id: 'SLA-1',
    name: 'VPN timeout in Hyderabad office',
    project: 'Helios EHR rollout',
    priority: 'HIGH',
    firstResponse: '1 Hours',
    resolution: '8 Hours',
    compliance: '75%',
  },
  {
    id: 'SLA-2',
    name: 'Invoice PDF missing tax',
    project: 'Cedar logistics portal',
    priority: 'MEDIUM',
    firstResponse: '4 Hours',
    resolution: '24 Hours',
    compliance: '50%',
  },
  {
    id: 'SLA-3',
    name: 'Add SSO for LMS',
    project: 'Nimbus LMS',
    priority: 'LOW',
    firstResponse: '8 Hours',
    resolution: '72 Hours',
    compliance: '25%',
  },
];

export const MOCK_ASSETS: TableRow[] = [
  {
    id: 'AST-88',
    name: 'MacBook Pro 14',
    type: 'Laptop',
    serial: 'C02X1',
    assignee: 'Shriya Gunda',
    status: 'ASSIGNED',
  },
  {
    id: 'AST-89',
    name: 'Pixel 8',
    type: 'Mobile',
    serial: 'PX8-22',
    assignee: 'Indurthi Venkata Subbarao',
    status: 'ASSIGNED',
  },
  {
    id: 'AST-90',
    name: 'Dell Latitude 5440',
    type: 'Laptop',
    serial: 'DL-5440-09',
    assignee: '—',
    status: 'AVAILABLE',
  },
];

export const MOCK_ASSET_ASSIGNMENTS: TableRow[] = [
  { id: 'AA-1', asset: 'MacBook Pro 14', employee: 'Shriya Gunda', from: '2025-11-02', until: '—' },
  {
    id: 'AA-2',
    asset: 'Pixel 8',
    employee: 'Indurthi Venkata Subbarao',
    from: '2026-02-14',
    until: '—',
  },
];

export const MOCK_MAINTENANCE: TableRow[] = [
  {
    id: 'MN-3',
    asset: 'Dell Latitude 5440',
    vendor: 'Dell ProSupport',
    due: '2026-09-01',
    status: 'SCHEDULED',
  },
  {
    id: 'MN-4',
    asset: 'Firewall HA pair',
    vendor: 'Fortinet',
    due: '2026-08-20',
    status: 'OVERDUE',
  },
];

export const MOCK_WARRANTY: TableRow[] = [
  {
    id: 'WR-1',
    asset: 'MacBook Pro 14',
    vendor: 'AppleCare',
    expires: '2027-11-02',
    status: 'ACTIVE',
  },
  {
    id: 'WR-2',
    asset: 'Firewall HA pair',
    vendor: 'Fortinet',
    expires: '2026-09-12',
    status: 'EXPIRING_SOON',
  },
];

export const MOCK_LICENSES: TableRow[] = [
  {
    id: 'LIC-1',
    name: 'JetBrains All Products',
    seats: 40,
    used: 36,
    renews: '2026-12-01',
    status: 'ACTIVE',
  },
  {
    id: 'LIC-2',
    name: 'Microsoft 365 E3',
    seats: 80,
    used: 71,
    renews: '2027-03-15',
    status: 'ACTIVE',
  },
];

export const MOCK_CONTRACTS: TableRow[] = [
  {
    id: 'CT-14',
    name: 'Helios MSA',
    party: 'Helios Hospitals',
    type: 'CONTRACT',
    expires: '2027-04-01',
    status: 'ACTIVE',
  },
  {
    id: 'CT-15',
    name: 'Cedar SOW-2',
    party: 'Cedar Logistics',
    type: 'CONTRACT',
    expires: '2026-10-30',
    status: 'ACTIVE',
  },
];

export const MOCK_POLICIES: TableRow[] = [
  {
    id: 'PL-1',
    name: 'Information security policy',
    owner: 'Admin',
    updated: '2026-06-12',
    status: 'PUBLISHED',
  },
  {
    id: 'PL-2',
    name: 'Leave policy FY26',
    owner: 'HR',
    updated: '2026-04-01',
    status: 'PUBLISHED',
  },
];

export const MOCK_OFFERS: TableRow[] = [
  {
    id: 'OF-9',
    name: 'Helios Phase 2 proposal',
    customer: 'Helios Hospitals',
    amount: '₹18.0L',
    status: 'SENT',
  },
  {
    id: 'OF-10',
    name: 'Cedar TMS addendum',
    customer: 'Cedar Logistics',
    amount: '₹4.5L',
    status: 'DRAFT',
  },
];

export const MOCK_FILES: TableRow[] = [
  {
    id: 'FL-1',
    name: 'Helios-MSA.pdf',
    folder: 'Contracts',
    size: '1.2 MB',
    modified: '2026-08-12',
  },
  {
    id: 'FL-2',
    name: 'Leave-policy.docx',
    folder: 'Policies',
    size: '240 KB',
    modified: '2026-04-01',
  },
  {
    id: 'FL-3',
    name: 'Orbit-proposal.pptx',
    folder: 'Offers',
    size: '6.8 MB',
    modified: '2026-07-22',
  },
];

export const MOCK_USERS: TableRow[] = COMPANY_EMPLOYEES.map((employee) => ({
  id: employee.id.replace('EMP', 'U'),
  name: employee.name,
  email: employee.email,
  phone: employee.phone,
  designation: employee.designation,
  role: employee.role,
  status: employee.status,
}));

export const MOCK_CUSTOM_FIELDS: TableRow[] = [
  { id: 'CF-1', module: 'Leads', name: 'Industry vertical', type: 'Select', required: 'No' },
  { id: 'CF-2', module: 'Projects', name: 'Billing model', type: 'Select', required: 'Yes' },
  { id: 'CF-3', module: 'Tickets', name: 'Affected service', type: 'Text', required: 'No' },
];

export const MOCK_AUDIT: TableRow[] = [
  {
    id: 'QT-2081',
    actor: BDE.name,
    action: 'UPDATE',
    entity: 'Quotation',
    at: '2026-08-25 09:14',
  },
  {
    id: 'HD-1042',
    actor: 'System',
    action: 'CREATE',
    entity: 'Ticket',
    at: '2026-08-25 09:08',
  },
  {
    id: 'LV-21',
    actor: HR_EXEC.name,
    action: 'APPROVE',
    entity: 'Leave',
    at: '2026-08-24 18:02',
  },
];

export const MOCK_MY_TASKS: TableRow[] = [
  {
    id: 'TS-501',
    title: 'HL7 mapping',
    project: 'Helios EHR Phase 2',
    assignee: 'Demo User',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    due: '2026-08-29',
  },
  {
    id: 'TS-510',
    title: 'Update timesheet W35',
    project: 'Internal',
    assignee: 'Demo User',
    priority: 'MEDIUM',
    status: 'TODO',
    due: '2026-08-28',
  },
];

export const MOCK_MY_TIMESHEETS: TableRow[] = [
  {
    id: 'TM-80',
    employee: 'Demo User',
    project: 'Helios EHR Phase 2',
    date: '2026-08-24',
    login: '09:00',
    logout: '18:00',
    hours: 9,
    status: 'SUBMITTED',
  },
  {
    id: 'TM-81',
    employee: 'Demo User',
    project: 'Internal',
    date: '2026-08-23',
    login: '09:30',
    logout: '11:30',
    hours: 2,
    status: 'APPROVED',
  },
];

export const MOCK_MY_LEAVE: TableRow[] = [
  { id: 'LV-30', type: 'Casual', from: '2026-09-11', to: '2026-09-11', status: 'PENDING' },
  { id: 'LV-23', type: 'Sick', from: '2026-08-10', to: '2026-08-11', status: 'APPROVED' },
];

export const MOCK_PORTAL_TICKETS: TableRow[] = [
  {
    id: 'HD-1042',
    subject: 'VPN timeout in Hyderabad office',
    priority: 'HIGH',
    status: 'OPEN',
    updated: '2026-08-25',
  },
  {
    id: 'HD-0990',
    subject: 'New user access',
    priority: 'LOW',
    status: 'RESOLVED',
    updated: '2026-08-12',
  },
];

export const MOCK_PORTAL_INVOICES: TableRow[] = [
  { id: 'INV-331', amount: '₹7.5L', due: '2026-09-05', status: 'UNPAID' },
  { id: 'INV-280', amount: '₹6.0L', due: '2026-07-05', status: 'PAID' },
];

export const MOCK_PORTAL_PROJECTS: TableRow[] = [
  {
    id: 'PR-31',
    name: 'Helios EHR Phase 2',
    status: 'IN_PROGRESS',
    milestone: 'Data migration',
    progress: '62%',
  },
];

export const GANTT_TASKS: GanttTask[] = [
  {
    id: 'g1',
    name: 'Discovery',
    project: 'Helios EHR Phase 2',
    startWeek: 1,
    duration: 2,
    progress: 100,
  },
  {
    id: 'g2',
    name: 'HL7 mapping',
    project: 'Helios EHR Phase 2',
    startWeek: 3,
    duration: 4,
    progress: 55,
  },
  { id: 'g3', name: 'UAT', project: 'Helios EHR Phase 2', startWeek: 7, duration: 2, progress: 10 },
  { id: 'g4', name: 'Route engine', project: 'Cedar TMS', startWeek: 2, duration: 5, progress: 30 },
  { id: 'g5', name: 'Pilot', project: 'Cedar TMS', startWeek: 8, duration: 3, progress: 0 },
  {
    id: 'g6',
    name: 'Content model',
    project: 'Nimbus LMS',
    startWeek: 4,
    duration: 3,
    progress: 20,
  },
];

export const KB_ARTICLES: KbArticle[] = [
  {
    id: 'KB-1',
    title: 'Reset VPN client on Windows',
    category: 'Network',
    updated: '2026-08-18',
    views: 214,
    body: 'Sign out of the VPN client, flush DNS, then reconnect using the Hyderabad gateway. If the tunnel still drops, collect logs from %AppData%\\vpn\\logs and attach them to the ticket.',
  },
  {
    id: 'KB-2',
    title: 'How invoices calculate GST',
    category: 'Billing',
    updated: '2026-07-02',
    views: 88,
    body: 'GST is applied on taxable line items after discounts. Reverse charge is flagged on the invoice when the place of supply differs from the billing state.',
  },
  {
    id: 'KB-3',
    title: 'Requesting a software license',
    category: 'IT',
    updated: '2026-08-01',
    views: 143,
    body: 'Open an IT ticket with the product name, number of seats, and cost center. Approvals route to the department head and Finance.',
  },
];

export const CHART_OF_ACCOUNTS: AccountNode[] = [
  {
    code: '1000',
    name: 'Assets',
    type: 'Header',
    children: [
      { code: '1100', name: 'Cash and bank', type: 'Asset' },
      { code: '1200', name: 'Accounts receivable', type: 'Asset' },
      { code: '1500', name: 'Fixed assets', type: 'Asset' },
    ],
  },
  {
    code: '2000',
    name: 'Liabilities',
    type: 'Header',
    children: [
      { code: '2100', name: 'Accounts payable', type: 'Liability' },
      { code: '2200', name: 'GST payable', type: 'Liability' },
    ],
  },
  {
    code: '4000',
    name: 'Income',
    type: 'Header',
    children: [
      { code: '4100', name: 'Project services', type: 'Income' },
      { code: '4200', name: 'Support retainers', type: 'Income' },
    ],
  },
  {
    code: '5000',
    name: 'Expenses',
    type: 'Header',
    children: [
      { code: '5100', name: 'Salaries', type: 'Expense' },
      { code: '5200', name: 'Cloud infrastructure', type: 'Expense' },
    ],
  },
];

export const NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    type: 'reminder',
    title: 'Follow-up due',
    body: 'Demo recap call with Helios Hospitals',
    time: '10 min ago',
    unread: true,
    path: ROUTES.CRM_FOLLOW_UPS,
  },
  {
    id: 'n2',
    type: 'sla',
    title: 'SLA alert',
    body: 'Ticket HD-1042 has consumed 80% of its SLA',
    time: '25 min ago',
    unread: true,
    path: ROUTES.HD_TICKETS,
  },
  {
    id: 'n3',
    type: 'email',
    title: 'Quotation accepted',
    body: 'Orbit Fintech accepted QT-2083',
    time: '1 hour ago',
    unread: false,
    path: ROUTES.CRM_QUOTATIONS,
  },
  {
    id: 'n4',
    type: 'task',
    title: 'Timesheet reminder',
    body: 'Submit hours for week 35',
    time: 'Yesterday',
    unread: false,
    path: ROUTES.MY_TIMESHEETS,
  },
];

export const SEARCH_INDEX: SearchHit[] = [
  {
    id: 's1',
    title: 'Priya Sharma',
    subtitle: 'Lead · Apex Retail',
    path: ROUTES.CRM_LEADS,
    module: 'CRM',
  },
  {
    id: 's2',
    title: 'Helios Hospitals',
    subtitle: 'Customer · Healthcare',
    path: ROUTES.CRM_CUSTOMERS,
    module: 'CRM',
  },
  {
    id: 's3',
    title: 'Helios EHR Phase 2',
    subtitle: 'Project · In progress',
    path: ROUTES.PM_PROJECTS,
    module: 'Projects',
  },
  {
    id: 's4',
    title: 'HD-1042 VPN timeout',
    subtitle: 'Ticket · High priority',
    path: ROUTES.HD_TICKETS,
    module: 'Helpdesk',
  },
  {
    id: 's5',
    title: 'INV-332 Cedar Logistics',
    subtitle: 'Invoice · Overdue',
    path: ROUTES.FIN_INVOICES,
    module: 'Finance',
  },
  {
    id: 's7',
    title: 'Pathalavath Chender',
    subtitle: 'CEO · SUPER_ADMIN',
    path: ROUTES.HR_EMPLOYEES,
    module: 'HR',
  },
  {
    id: 's7b',
    title: 'Shriya Gunda',
    subtitle: 'Java Developer · Employee',
    path: ROUTES.HR_EMPLOYEES,
    module: 'HR',
  },
  {
    id: 's7c',
    title: 'Kareti Sravani',
    subtitle: 'Team Lead · Project Manager',
    path: ROUTES.HR_EMPLOYEES,
    module: 'HR',
  },
  {
    id: 's8',
    title: 'MacBook Pro 14',
    subtitle: 'Asset · Assigned',
    path: ROUTES.AM_ASSETS,
    module: 'Assets',
  },
];

export const INTEGRATIONS = [
  {
    name: 'Mattermost',
    description: 'Team chat and incident channels',
    url: 'https://mattermost.com',
    status: 'Connected',
  },
  {
    name: 'GitLab CE',
    description: 'Source control and CI pipelines',
    url: 'https://gitlab.com',
    status: 'Connected',
  },
  {
    name: 'BookStack',
    description: 'Internal documentation wiki',
    url: 'https://www.bookstackapp.com',
    status: 'Available',
  },
  {
    name: 'Vaultwarden',
    description: 'Shared credential vault',
    url: 'https://github.com/dani-garcia/vaultwarden',
    status: 'Available',
  },
  {
    name: 'Email (SMTP)',
    description: 'Verification, password resets, and CRM notification mail',
    url: '/admin/settings',
    status: 'Available',
  },
];
