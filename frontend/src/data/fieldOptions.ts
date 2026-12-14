import { ROLE_LABELS } from '../constants/roles';
import { COMPANY_EMPLOYEES } from './companyEmployees';

const DEPARTMENTS = [...new Set(COMPANY_EMPLOYEES.map((employee) => employee.department))];
const DESIGNATIONS = [
  'Employee',
  ...new Set(COMPANY_EMPLOYEES.map((employee) => employee.designation)),
];
const ROLE_CODES = Object.keys(ROLE_LABELS);

export const FIELD_OPTIONS: Record<string, string[]> = {
  stage: ['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'],
  priority: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
  health: ['On track', 'At risk', 'Closed'],
  type: [
    'CALL',
    'EMAIL',
    'MEETING',
    'FOLLOW_UP',
    'NOTE',
    'Laptop',
    'Mobile',
    'Other',
    'CONTRACT',
    'Receipt',
    'Payment',
    'Sick',
    'Planned',
    'Casual',
    'Earned',
  ],
  department: DEPARTMENTS,
  designation: DESIGNATIONS,
  role: ROLE_CODES,
  source: ['Website', 'Referral', 'Event', 'LinkedIn', 'Cold call'],
  method: ['BANK_TRANSFER', 'CASH', 'UPI', 'CARD', 'CHEQUE'],
};

/** Status values that match each module's API / Prisma enum. */
export const MODULE_STATUS_OPTIONS: Record<string, string[]> = {
  leads: ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST'],
  customers: ['ACTIVE', 'INACTIVE'],
  followUps: ['PENDING', 'COMPLETED', 'CANCELLED'],
  quotations: ['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED'],
  projects: ['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'],
  tasks: ['TODO', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
  myTasks: ['TODO', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
  timesheets: ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'],
  myTimesheets: ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'],
  milestones: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'DELAYED'],
  employees: ['ACTIVE', 'INACTIVE', 'ON_LEAVE', 'TERMINATED'],
  attendance: ['PRESENT', 'ABSENT', 'HALF_DAY', 'REMOTE'],
  leave: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'],
  myLeave: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'],
  payroll: ['DRAFT', 'PROCESSING', 'COMPLETED'],
  salarySlips: ['GENERATED', 'SENT', 'PAID'],
  recruitment: ['OPEN', 'CLOSED', 'ON_HOLD'],
  tickets: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED'],
  ticketAssignments: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED'],
  portalTickets: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED'],
  assets: ['AVAILABLE', 'ASSIGNED', 'RETIRED', 'IN_REPAIR'],
  maintenance: ['SCHEDULED', 'COMPLETED', 'OVERDUE', 'CANCELLED'],
  warranty: ['ACTIVE', 'EXPIRING_SOON', 'EXPIRED'],
  licenses: ['ACTIVE', 'EXPIRING_SOON', 'EXPIRED'],
  invoices: ['DRAFT', 'SENT', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'CANCELLED'],
  portalInvoices: ['DRAFT', 'SENT', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'CANCELLED'],
  purchases: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'RECEIVED'],
  payments: ['PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'],
  expenses: ['SUBMITTED', 'APPROVED', 'REJECTED', 'PAID'],
  banking: ['ACTIVE', 'INACTIVE'],
  vendors: ['ACTIVE', 'INACTIVE'],
  contracts: ['DRAFT', 'ACTIVE', 'EXPIRED', 'ARCHIVED'],
  policies: ['DRAFT', 'ACTIVE', 'EXPIRED', 'ARCHIVED'],
  offers: ['DRAFT', 'ACTIVE', 'EXPIRED', 'ARCHIVED'],
  users: ['ACTIVE', 'INACTIVE', 'SUSPENDED'],
  portalProjects: ['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'],
};

function withCurrentValue(options: string[], currentValue?: string): string[] {
  const unique = [...new Set(options)];
  if (currentValue && currentValue.trim() !== '' && !unique.includes(currentValue)) {
    unique.unshift(currentValue);
  }
  return unique;
}

export function statusOptionsForModule(moduleId: string, currentValue?: string): string[] | undefined {
  const options = MODULE_STATUS_OPTIONS[moduleId];
  if (!options) {
    return undefined;
  }
  return withCurrentValue(options, currentValue);
}

export function optionsForField(
  fieldName: string,
  currentValue?: string,
  moduleId?: string,
): string[] | undefined {
  if (moduleId === 'customFields') {
    return undefined;
  }
  const key = fieldName.toLowerCase();
  if (key === 'status') {
    return moduleId ? statusOptionsForModule(moduleId, currentValue) : undefined;
  }
  // My Leave request form: only Sick / Planned.
  if (moduleId === 'myLeave' && (key === 'type' || key === 'leavetype')) {
    return withCurrentValue(['Sick', 'Planned'], currentValue);
  }
  const matchedKey = Object.keys(FIELD_OPTIONS).find(
    (optionKey) => key === optionKey || key.endsWith(`_${optionKey}`) || key.endsWith(optionKey),
  );
  if (!matchedKey) {
    return undefined;
  }
  return withCurrentValue(FIELD_OPTIONS[matchedKey], currentValue);
}
