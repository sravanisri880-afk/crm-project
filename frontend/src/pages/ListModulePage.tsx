import AddOutlined from '@mui/icons-material/AddOutlined';
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useAppSelector } from '../hooks/useStore';
import { DataTable } from '../components/common/DataTable';
import { DatePickerField } from '../components/common/DatePickerField';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { iconForField } from '../constants/fieldIcons';
import { MODULE_ICONS } from '../constants/moduleIcons';
import { AppRole, ROLE_LABELS } from '../constants/roles';
import { optionsForField, statusOptionsForModule } from '../data/fieldOptions';
import type { FieldDef, StatDef } from '../data/moduleRegistry';
import { MODULES } from '../data/moduleRegistry';
import type { TableRow } from '../data/mockData';
import {
  formatAmPm,
} from '../utils/timesheetTimeSlots';
import { isTimesheetDateWritable, toIsoDateLocal } from '../utils/timesheetWeek';
import { isDateField } from '../utils/dateFields';
import { filterFieldsByAccess, isFormFieldRequired } from '../utils/fieldAccess';
import { filterAccessibleReferenceKeys } from '../utils/permissions';
import {
  applyCustomFieldDropdowns,
  customFieldSelectPlaceholder,
} from '../utils/customFieldOptions';
import {
  applyManualEntryForCreate,
  applyReferenceDropdowns,
  fetchReferenceOptions,
  mockReferenceOptions,
  referenceKeysForModule,
  referenceKeysWithModuleOverrides,
  selectPlaceholderForField,
  type ReferenceKey,
} from '../utils/referenceDropdowns';
import {
  createOpportunityRequest,
  deleteOpportunityRequest,
  listOpportunitiesRequest,
  opportunityStatsToCards,
  updateOpportunityRequest,
} from '../services/opportunitiesApi';
import {
  createCustomerRequest,
  customerStatsToCards,
  deleteCustomerRequest,
  listCustomersRequest,
  updateCustomerRequest,
} from '../services/customersApi';
import {
  createQuotationRequest,
  deleteQuotationRequest,
  listQuotationsRequest,
  quotationStatsToCards,
  updateQuotationRequest,
} from '../services/quotationsApi';
import {
  createFollowUpRequest,
  deleteFollowUpRequest,
  followUpStatsToCards,
  listFollowUpsRequest,
  updateFollowUpRequest,
} from '../services/followUpsApi';
import {
  createLeadRequest,
  deleteLeadRequest,
  getApiErrorMessage,
  leadStatsToCards,
  listLeadsRequest,
  updateLeadRequest,
} from '../services/leadsApi';
import {
  createProjectRequest,
  deleteProjectRequest,
  listProjectsRequest,
  projectStatsToCards,
  updateProjectRequest,
} from '../services/projectsApi';
import {
  createAttendanceRequest,
  attendanceStatsToCards,
  deleteAttendanceRequest,
  listAttendanceRequest,
  updateAttendanceRequest,
} from '../services/attendanceApi';
import {
  createLeaveRequest,
  deleteLeaveRequest,
  leaveStatsToCards,
  listLeaveRequest,
  updateLeaveRequest,
} from '../services/leaveApi';
import {
  approveMyLeaveRequest,
  createMyLeaveRequest,
  deleteMyLeaveRequest,
  listMyLeaveRequest,
  myLeaveStatsToCards,
  revertMyLeaveRequest,
  updateMyLeaveRequest,
} from '../services/myLeaveApi';
import {
  createPayrollRequest,
  deletePayrollRequest,
  listPayrollRequest,
  payrollStatsToCards,
  updatePayrollRequest,
} from '../services/payrollApi';
import {
  createSalarySlipRequest,
  deleteSalarySlipRequest,
  listSalarySlipsRequest,
  salarySlipStatsToCards,
  updateSalarySlipRequest,
} from '../services/salarySlipsApi';
import {
  createRecruitmentRequest,
  deleteRecruitmentRequest,
  listRecruitmentRequest,
  recruitmentStatsToCards,
  updateRecruitmentRequest,
} from '../services/recruitmentApi';
import {
  createTaskRequest,
  deleteTaskRequest,
  listTasksRequest,
  taskStatsToCards,
  updateTaskRequest,
} from '../services/tasksApi';
import {
  createMyTaskRequest,
  deleteMyTaskRequest,
  listMyTasksRequest,
  myTaskStatsToCards,
  updateMyTaskRequest,
} from '../services/myTasksApi';
import {
  createTaskAssignmentRequest,
  deleteTaskAssignmentRequest,
  listTaskAssignmentsRequest,
  taskAssignmentStatsToCards,
  updateTaskAssignmentRequest,
} from '../services/taskAssignmentsApi';
import { listTaskAssignmentAssigneeOptionsRequest } from '../services/taskAssignmentsApi';
import {
  createTimesheetRequest,
  deleteTimesheetRequest,
  listTimesheetsRequest,
  timesheetStatsToCards,
  updateTimesheetRequest,
} from '../services/timesheetsApi';
import {
  approveMyTimesheetRequest,
  createMyTimesheetRequest,
  deleteMyTimesheetRequest,
  listMyTimesheetsRequest,
  myTimesheetStatsToCards,
  revertMyTimesheetRequest,
  updateMyTimesheetRequest,
} from '../services/myTimesheetsApi';
import {
  createMilestoneRequest,
  deleteMilestoneRequest,
  listMilestonesRequest,
  milestoneStatsToCards,
  updateMilestoneRequest,
} from '../services/milestonesApi';
import {
  createTicketRequest,
  deleteTicketRequest,
  listTicketsRequest,
  ticketStatsToCards,
  updateTicketRequest,
} from '../services/ticketsApi';
import {
  createTicketAssignmentRequest,
  deleteTicketAssignmentRequest,
  listTicketAssignmentsRequest,
  ticketAssignmentStatsToCards,
  updateTicketAssignmentRequest,
} from '../services/ticketAssignmentsApi';
import {
  createSlaPolicyRequest,
  deleteSlaPolicyRequest,
  hoursFieldInputValue,
  listSlaPoliciesRequest,
  slaStatsToCards,
  updateSlaPolicyRequest,
} from '../services/slaApi';
import {
  createAssetRequest,
  deleteAssetRequest,
  listAssetsRequest,
  assetStatsToCards,
  updateAssetRequest,
} from '../services/assetsApi';
import {
  createAssetAssignmentRequest,
  deleteAssetAssignmentRequest,
  listAssetAssignmentsRequest,
  assetAssignmentStatsToCards,
  updateAssetAssignmentRequest,
} from '../services/assetAssignmentsApi';
import {
  createMaintenanceRequest,
  deleteMaintenanceRequest,
  listMaintenanceRequest,
  maintenanceStatsToCards,
  updateMaintenanceRequest,
} from '../services/maintenanceApi';
import {
  createWarrantyRequest,
  deleteWarrantyRequest,
  listWarrantyRequest,
  updateWarrantyRequest,
  warrantyStatsToCards,
} from '../services/warrantyApi';
import {
  createLicenseRequest,
  deleteLicenseRequest,
  licenseStatsToCards,
  listLicensesRequest,
  updateLicenseRequest,
} from '../services/licensesApi';
import {
  createInvoiceRequest,
  deleteInvoiceRequest,
  listInvoicesRequest,
  invoiceStatsToCards,
  updateInvoiceRequest,
} from '../services/invoicesApi';
import {
  createPurchaseRequest,
  deletePurchaseRequest,
  listPurchasesRequest,
  purchaseStatsToCards,
  updatePurchaseRequest,
} from '../services/purchasesApi';
import {
  createVendorRequest,
  deleteVendorRequest,
  listVendorsRequest,
  updateVendorRequest,
  vendorStatsToCards,
} from '../services/vendorsApi';
import {
  createPaymentRequest,
  deletePaymentRequest,
  listPaymentsRequest,
  paymentStatsToCards,
  updatePaymentRequest,
} from '../services/paymentsApi';
import {
  createExpenseRequest,
  deleteExpenseRequest,
  expenseStatsToCards,
  listExpensesRequest,
  updateExpenseRequest,
} from '../services/expensesApi';
import {
  createBankingRequest,
  deleteBankingRequest,
  bankingStatsToCards,
  listBankingRequest,
  updateBankingRequest,
} from '../services/bankingApi';
import {
  createContractRequest,
  deleteContractRequest,
  contractStatsToCards,
  listContractsRequest,
  updateContractRequest,
} from '../services/contractsApi';
import {
  createPolicyRequest,
  deletePolicyRequest,
  policyStatsToCards,
  listPoliciesRequest,
  updatePolicyRequest,
} from '../services/policiesApi';
import {
  createOfferRequest,
  deleteOfferRequest,
  offerStatsToCards,
  listOffersRequest,
  updateOfferRequest,
} from '../services/offersApi';
import {
  auditStatsToCards,
  listAuditLogsRequest,
} from '../services/auditApi';
import {
  createEmployeeRequest,
  deleteEmployeeRequest,
  employeeStatsToCards,
  listEmployeesRequest,
  updateEmployeeRequest,
} from '../services/employeesApi';
import {
  createCustomFieldRequest,
  customFieldStatsToCards,
  deleteCustomFieldRequest,
  listCustomFieldsRequest,
  updateCustomFieldRequest,
} from '../services/customFieldsApi';
import {
  createDepartmentRequest,
  deleteDepartmentRequest,
  departmentStatsToCards,
  listDepartmentsRequest,
  updateDepartmentRequest,
} from '../services/departmentsApi';
import {
  createUserRequest,
  deleteUserRequest,
  listUsersRequest,
  updateUserRequest,
  userStatsToCards,
} from '../services/usersApi';

import type { CustomerListItem } from '../types/customer';
import type { AttendanceListItem } from '../types/attendance';
import type { CustomFieldListItem } from '../types/customField';
import type { DepartmentListItem } from '../types/department';
import type { EmployeeListItem } from '../types/employee';
import type { LeaveListItem } from '../types/leave';
import type { MyLeaveListItem } from '../types/myLeave';
import type { PayrollListItem } from '../types/payroll';
import type { SalarySlipListItem } from '../types/salarySlip';
import type { JobPostingListItem } from '../types/recruitment';
import type { TaskListItem } from '../types/task';
import type { MyTaskListItem } from '../types/myTask';
import type { TaskAssignmentListItem } from '../types/taskAssignment';
import type { TimesheetListItem } from '../types/timesheet';
import type { MyTimesheetListItem } from '../types/myTimesheet';
import type { MilestoneListItem } from '../types/milestone';
import type { TicketListItem } from '../types/ticket';
import type { TicketAssignmentListItem } from '../types/ticketAssignment';
import type { SlaPolicyListItem } from '../types/sla';
import type { AssetListItem } from '../types/asset';
import type { AssetAssignmentListItem } from '../types/assetAssignment';
import type { MaintenanceListItem } from '../types/maintenance';
import type { WarrantyListItem } from '../types/warranty';
import type { LicenseListItem } from '../types/license';
import type { InvoiceListItem } from '../types/invoice';
import type { PurchaseListItem } from '../types/purchase';
import type { VendorListItem } from '../types/vendor';
import type { PaymentListItem } from '../types/payment';
import type { ExpenseListItem } from '../types/expense';
import type { BankingListItem } from '../types/banking';
import type { ContractListItem } from '../types/contract';
import type { PolicyListItem } from '../types/policy';
import type { OfferListItem } from '../types/offer';
import type { AuditListItem } from '../types/audit';
import type { FollowUpListItem } from '../types/followUp';
import type { LeadListItem } from '../types/lead';
import type { OpportunityListItem } from '../types/opportunity';
import type { ProjectListItem } from '../types/project';
import type { QuotationListItem } from '../types/quotation';
import type { UserListItem } from '../types/user';
import { isDemoSession } from '../utils/sessionPrefs';

const STAT_COLORS = ['#059669', '#7c3aed', '#2563eb', '#d97706', '#e11d48', '#0891b2'];

interface ListModulePageProps {
  moduleId: string;
}
type DialogMode = 'create' | 'edit';

function enrichField(field: FieldDef, moduleId: string, currentValue?: string): FieldDef {
  if (moduleId === 'customFields') {
    if (isDateField(field.name, field.label, field.type)) {
      return { ...field, type: 'date' };
    }
    return field;
  }
  if (isDateField(field.name, field.label, field.type)) {
    return { ...field, type: 'date' };
  }
  if (field.name === 'status') {
    const options = statusOptionsForModule(moduleId, currentValue);
    if (options) {
      return { ...field, type: 'select', options };
    }
  }
  if (field.options && field.options.length > 0) {
    return field;
  }
  const options = optionsForField(field.name, currentValue, moduleId);
  if (!options) {
    return field;
  }
  return { ...field, type: 'select', options };
}

function fieldsForEdit(
  definition: (typeof MODULES)[string],
  moduleId: string,
  row?: TableRow,
): FieldDef[] {
  const base =
    definition.fields.length > 0
      ? [
          ...definition.fields,
          ...definition.columns
            .filter(
              (column) =>
                column.key !== 'id' &&
                // Users keep a combined Name column in the table; edit uses first/last name.
                !(moduleId === 'users' && column.key === 'name') &&
                !definition.fields.some((field) => field.name === column.key),
            )
            .map((column) => ({ name: column.key, label: column.label })),
        ]
      : definition.columns
          .filter((column) => column.key !== 'id')
          .map((column) => ({ name: column.key, label: column.label }));

  return base.map((field) =>
    enrichField(field, moduleId, row ? String(row[field.name] ?? '') : undefined),
  );
}

function fieldsForCreate(definition: (typeof MODULES)[string], moduleId: string): FieldDef[] {
  const fields = [...definition.fields];
  // Users / my leave / tickets: status is set by the API — do not show on create.
  if (
    moduleId !== 'users' &&
    moduleId !== 'myLeave' &&
    moduleId !== 'tickets' &&
    definition.columns.some((column) => column.key === 'status') &&
    !fields.some((field) => field.name === 'status')
  ) {
    fields.push({ name: 'status', label: 'Status', type: 'select' });
  }
  if (
    definition.columns.some((column) => column.key === 'stage') &&
    !fields.some((field) => field.name === 'stage')
  ) {
    fields.push({ name: 'stage', label: 'Stage', type: 'select' });
  }
  return fields.map((field) => enrichField(field, moduleId));
}

function leadToRow(lead: LeadListItem): TableRow {
  return {
    id: lead.id,
    name: lead.name,
    company: lead.company,
    customer: lead.customer,
    email: lead.email,
    phone: lead.phone,
    source: lead.source,
    owner: lead.owner,
    value: lead.value,
    status: lead.status,
    priority: lead.priority,
  };
}

function customerToRow(customer: CustomerListItem): TableRow {
  return {
    id: customer.id,
    name: customer.name,
    industry: customer.industry,
    city: customer.city,
    owner: customer.owner,
    arr: customer.arr,
    status: customer.status,
  };
}

function opportunityToRow(opportunity: OpportunityListItem): TableRow {
  return {
    id: opportunity.id,
    name: opportunity.name,
    customer: opportunity.customer,
    amount: opportunity.amount,
    close: opportunity.close,
    owner: opportunity.owner,
    stage: opportunity.stage,
  };
}

function followUpToRow(followUp: FollowUpListItem): TableRow {
  return {
    id: followUp.id,
    subject: followUp.subject,
    related: followUp.related,
    type: followUp.type,
    due: followUp.due,
    owner: followUp.owner,
    status: followUp.status,
  };
}

function quotationToRow(quotation: QuotationListItem): TableRow {
  return {
    id: quotation.id,
    customer: quotation.customer,
    amount: quotation.amount,
    valid: quotation.valid,
    owner: quotation.owner,
    status: quotation.status,
  };
}

function projectToRow(project: ProjectListItem): TableRow {
  return {
    id: project.id,
    name: project.name,
    customer: project.customer,
    manager: project.manager,
    health: project.health,
    end: project.end,
    status: project.status,
  };
}

function userToRow(user: UserListItem): TableRow {
  return {
    id: user.userCode,
    _id: user._id,
    name: user.name,
    firstName: user.firstName,
    lastName: user.lastName,
    designation: user.designation,
    email: user.email,
    phone: user.phone,
    role: user.roleName || user.role,
    status: user.status,
  };
}

function departmentToRow(department: DepartmentListItem): TableRow {
  return {
    id: department.id,
    name: department.name,
    head: department.head,
    members: department.members,
    budget: department.budget,
  };
}

function customFieldToRow(customField: CustomFieldListItem): TableRow {
  const displayId = customField.fieldCode || customField.id;
  return {
    id: displayId,
    _id: customField._id,
    module: customField.module,
    name: customField.name,
    type: customField.type,
    required: customField.required,
  };
}

function employeeToRow(employee: EmployeeListItem): TableRow {
  return {
    id: employee.id,
    name: employee.name,
    designation: employee.designation,
    email: employee.email,
    phone: employee.phone,
    role: employee.role,
    status: employee.status,
  };
}

function attendanceToRow(record: AttendanceListItem): TableRow {
  return {
    id: record.id,
    employee: record.employee,
    date: record.date,
    in: record.in,
    out: record.out,
    status: record.status,
  };
}

function leaveToRow(record: LeaveListItem): TableRow {
  return {
    id: record.id,
    employee: record.employee,
    type: record.type,
    from: record.from,
    to: record.to,
    status: record.status,
  };
}

function myLeaveToRow(record: MyLeaveListItem): TableRow {
  return {
    id: record.id,
    employee: record.employee,
    employeeUserId: record.employeeUserId,
    type: record.type,
    from: record.from,
    to: record.to,
    status: record.status,
    canApprove: record.canApprove ? '1' : '',
  };
}

function payrollToRow(record: PayrollListItem): TableRow {
  return {
    id: record.id,
    period: record.period,
    employees: record.employees,
    gross: record.gross,
    net: record.net,
    status: record.status,
  };
}

function salarySlipToRow(record: SalarySlipListItem): TableRow {
  return {
    id: record.id,
    employee: record.employee,
    period: record.period,
    net: record.net,
    status: record.status,
  };
}

function recruitmentToRow(record: JobPostingListItem): TableRow {
  return {
    id: record.id,
    title: record.title,
    department: record.department,
    openings: record.openings,
    applicants: record.applicants,
    status: record.status,
  };
}

function taskToRow(record: TaskListItem): TableRow {
  return {
    id: record.id,
    title: record.title,
    project: record.project,
    assignee: record.assignee,
    priority: record.priority,
    due: record.due,
    status: record.status,
  };
}

function myTaskToRow(record: MyTaskListItem): TableRow {
  return {
    id: record.id,
    title: record.title,
    project: record.project,
    assignee: record.assignee,
    priority: record.priority,
    due: record.due,
    status: record.status,
  };
}

function taskAssignmentToRow(record: TaskAssignmentListItem): TableRow {
  return {
    id: record.id,
    task: record.task,
    assignee: record.assignee,
    role: record.role,
    allocated: record.allocated,
    week: record.week,
  };
}

function timesheetToRow(record: TimesheetListItem): TableRow {
  return {
    id: record.id,
    employee: record.employee,
    project: record.project,
    date: record.date,
    hours: record.hours,
    status: record.status,
  };
}

function myTimesheetToRow(record: MyTimesheetListItem): TableRow {
  return {
    id: record.id,
    employee: record.employee,
    project: record.project,
    date: record.date,
    login: record.login ? formatAmPm(record.login) : '',
    logout: record.logout ? formatAmPm(record.logout) : '',
    loginValue: record.login,
    logoutValue: record.logout,
    hours: record.hours,
    status: record.status,
    canApprove: record.canApprove ? '1' : '',
  };
}

function milestoneToRow(record: MilestoneListItem): TableRow {
  return {
    id: record.id,
    name: record.name,
    project: record.project,
    due: record.due,
    status: record.status,
  };
}

function ticketToRow(record: TicketListItem): TableRow {
  return {
    id: record.id,
    subject: record.subject,
    description: record.description,
    status: record.status,
    createdBy: record.createdBy,
    project: record.project,
    priority: record.priority,
    assignedTo: record.assignedTo || record.employee,
    agent: record.agent,
    sla: record.sla,
  };
}

function ticketAssignmentToRow(record: TicketAssignmentListItem): TableRow {
  return {
    id: record.id,
    ticket: record.ticket,
    createdBy: record.createdBy,
    assignedTo: record.assignedTo || record.employee,
    employee: record.employee,
    agent: record.agent,
    description: record.description,
    assignedDate: record.assignedDate || record.since,
    since: record.since,
  };
}

function slaPolicyToRow(record: SlaPolicyListItem): TableRow {
  return {
    id: record.id,
    name: record.name,
    project: record.project,
    priority: record.priority,
    firstResponse: record.firstResponse,
    resolution: record.resolution,
    compliance: record.compliance || '—',
  };
}

function assetToRow(record: AssetListItem): TableRow {
  return {
    id: record.id,
    name: record.name,
    type: record.type,
    serial: record.serial,
    assignee: record.assignee,
    status: record.status,
  };
}

function assetAssignmentToRow(record: AssetAssignmentListItem): TableRow {
  return {
    id: record.id,
    asset: record.asset,
    employee: record.employee,
    from: record.from,
    until: record.until,
  };
}

function maintenanceToRow(record: MaintenanceListItem): TableRow {
  return {
    id: record.id,
    asset: record.asset,
    vendor: record.vendor,
    due: record.due,
    status: record.status,
  };
}

function warrantyToRow(record: WarrantyListItem): TableRow {
  return {
    id: record.id,
    asset: record.asset,
    vendor: record.vendor,
    expires: record.expires,
    status: record.status,
  };
}

function licenseToRow(record: LicenseListItem): TableRow {
  return {
    id: record.id,
    name: record.name,
    seats: record.seats,
    used: record.used,
    renews: record.renews,
    status: record.status,
  };
}

function invoiceToRow(record: InvoiceListItem): TableRow {
  return {
    id: record.id,
    customer: record.customer,
    amount: record.amount,
    due: record.due,
    status: record.status,
  };
}

function purchaseToRow(record: PurchaseListItem): TableRow {
  return {
    id: record.id,
    vendor: record.vendor,
    item: record.item,
    amount: record.amount,
    status: record.status,
  };
}

function vendorToRow(vendor: VendorListItem): TableRow {
  return {
    id: vendor.id,
    _id: vendor._id,
    name: vendor.name,
    email: vendor.email,
    phone: vendor.phone,
    status: vendor.status,
  };
}

function paymentToRow(record: PaymentListItem): TableRow {
  return {
    id: record.id,
    party: record.party,
    type: record.type,
    method: record.method,
    amount: record.amount,
    status: record.status,
  };
}

function expenseToRow(record: ExpenseListItem): TableRow {
  return {
    id: record.id,
    category: record.category,
    submittedBy: record.submittedBy,
    amount: record.amount,
    status: record.status,
  };
}

function bankingToRow(record: BankingListItem): TableRow {
  return {
    id: record.id,
    account: record.account,
    type: record.type,
    balance: record.balance,
    status: record.status,
  };
}

function contractToRow(record: ContractListItem): TableRow {
  return {
    id: record.id,
    name: record.name,
    party: record.party,
    type: record.type,
    expires: record.expires,
    status: record.status,
  };
}

function policyToRow(record: PolicyListItem): TableRow {
  return {
    id: record.id,
    name: record.name,
    owner: record.owner,
    updated: record.updated,
    status: record.status,
  };
}

function offerToRow(record: OfferListItem): TableRow {
  return {
    id: record.id,
    name: record.name,
    customer: record.customer,
    amount: record.amount,
    status: record.status,
  };
}

function auditToRow(record: AuditListItem): TableRow {
  return {
    id: record.id,
    _id: record._id,
    actor: record.actor,
    action: record.action,
    entity: record.entity,
    at: record.at,
  };
}

function exportAuditLogsCsv(columns: { key: string; label: string }[], rows: TableRow[]): void {
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const header = columns.map((column) => escape(column.label)).join(',');
  const lines = rows.map((row) =>
    columns.map((column) => escape(String(row[column.key] ?? ''))).join(','),
  );
  const blob = new Blob([[header, ...lines].join('\n')], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

type LiveModuleId =
  | 'leads'
  | 'customers'
  | 'opportunities'
  | 'followUps'
  | 'quotations'
  | 'projects'
  | 'users'
  | 'departments'
  | 'customFields'
  | 'employees'
  | 'attendance'
  | 'leave'
  | 'myLeave'
  | 'payroll'
  | 'salarySlips'
  | 'recruitment'
  | 'tasks'
  | 'myTasks'
  | 'taskAssignments'
  | 'timesheets'
  | 'myTimesheets'
  | 'milestones'
  | 'tickets'
  | 'ticketAssignments'
  | 'sla'
  | 'assets'
  | 'assetAssignments'
  | 'maintenance'
  | 'warranty'
  | 'licenses'
  | 'invoices'
  | 'purchases'
  | 'vendors'
  | 'payments'
  | 'expenses'
  | 'banking'
  | 'contracts'
  | 'policies'
  | 'offers'
  | 'audit';

function liveModuleId(moduleId: string): LiveModuleId | null {
  if (isDemoSession()) {
    return null;
  }
  if (
    moduleId === 'leads' ||
    moduleId === 'customers' ||
    moduleId === 'opportunities' ||
    moduleId === 'followUps' ||
    moduleId === 'quotations' ||
    moduleId === 'projects' ||
    moduleId === 'users' ||
    moduleId === 'departments' ||
    moduleId === 'customFields' ||
    moduleId === 'employees' ||
    moduleId === 'attendance' ||
    moduleId === 'leave' ||
    moduleId === 'myLeave' ||
    moduleId === 'payroll' ||
    moduleId === 'salarySlips' ||
    moduleId === 'recruitment' ||
    moduleId === 'tasks' ||
    moduleId === 'myTasks' ||
    moduleId === 'taskAssignments' ||
    moduleId === 'timesheets' ||
    moduleId === 'myTimesheets' ||
    moduleId === 'milestones' ||
    moduleId === 'tickets' ||
    moduleId === 'ticketAssignments' ||
    moduleId === 'sla' ||
    moduleId === 'assets' ||
    moduleId === 'assetAssignments' ||
    moduleId === 'maintenance' ||
    moduleId === 'warranty' ||
    moduleId === 'licenses' ||
    moduleId === 'invoices' ||
    moduleId === 'purchases' ||
    moduleId === 'vendors' ||
    moduleId === 'payments' ||
    moduleId === 'expenses' ||
    moduleId === 'banking' ||
    moduleId === 'contracts' ||
    moduleId === 'policies' ||
    moduleId === 'offers' ||
    moduleId === 'audit'
  ) {
    return moduleId;
  }
  return null;
}

async function refreshLiveModule(
  liveApi: LiveModuleId,
  options?: { statusGroup?: '' | 'pending' | 'approved' },
): Promise<{
  rows: TableRow[];
  stats: StatDef[];
}> {
  if (liveApi === 'leads') {
    const result = await listLeadsRequest();
    return { rows: result.leads.map(leadToRow), stats: leadStatsToCards(result.stats) };
  }
  if (liveApi === 'customers') {
    const result = await listCustomersRequest();
    return { rows: result.customers.map(customerToRow), stats: customerStatsToCards(result.stats) };
  }
  if (liveApi === 'opportunities') {
    const result = await listOpportunitiesRequest();
    return {
      rows: result.opportunities.map(opportunityToRow),
      stats: opportunityStatsToCards(result.stats),
    };
  }
  if (liveApi === 'followUps') {
    const result = await listFollowUpsRequest();
    return {
      rows: result.followUps.map(followUpToRow),
      stats: followUpStatsToCards(result.stats),
    };
  }
  if (liveApi === 'projects') {
    const result = await listProjectsRequest();
    return {
      rows: result.projects.map(projectToRow),
      stats: projectStatsToCards(result.stats),
    };
  }
  if (liveApi === 'users') {
    const result = await listUsersRequest();
    return {
      rows: result.users.map(userToRow),
      stats: userStatsToCards(result.stats),
    };
  }
  if (liveApi === 'departments') {
    const result = await listDepartmentsRequest();
    return {
      rows: result.departments.map(departmentToRow),
      stats: departmentStatsToCards(result.stats),
    };
  }
  if (liveApi === 'customFields') {
    const result = await listCustomFieldsRequest();
    return {
      rows: result.customFields.map(customFieldToRow),
      stats: customFieldStatsToCards(result.stats),
    };
  }
  if (liveApi === 'employees') {
    const result = await listEmployeesRequest();
    return {
      rows: result.employees.map(employeeToRow),
      stats: employeeStatsToCards(result.stats),
    };
  }
  if (liveApi === 'attendance') {
    const result = await listAttendanceRequest();
    return {
      rows: result.attendance.map(attendanceToRow),
      stats: attendanceStatsToCards(result.stats),
    };
  }
  if (liveApi === 'leave') {
    const result = await listLeaveRequest();
    return {
      rows: result.leaveRequests.map(leaveToRow),
      stats: leaveStatsToCards(result.stats),
    };
  }
  if (liveApi === 'myLeave') {
    const result = await listMyLeaveRequest(
      options?.statusGroup ? { statusGroup: options.statusGroup } : undefined,
    );
    return {
      rows: result.myLeaveRequests.map(myLeaveToRow),
      stats: myLeaveStatsToCards(result.stats),
    };
  }
  if (liveApi === 'payroll') {
    const result = await listPayrollRequest();
    return {
      rows: result.payrollRuns.map(payrollToRow),
      stats: payrollStatsToCards(result.stats),
    };
  }
  if (liveApi === 'salarySlips') {
    const result = await listSalarySlipsRequest();
    return {
      rows: result.salarySlips.map(salarySlipToRow),
      stats: salarySlipStatsToCards(result.stats),
    };
  }
  if (liveApi === 'recruitment') {
    const result = await listRecruitmentRequest();
    return {
      rows: result.jobPostings.map(recruitmentToRow),
      stats: recruitmentStatsToCards(result.stats),
    };
  }
  if (liveApi === 'tasks') {
    const result = await listTasksRequest();
    return {
      rows: result.tasks.map(taskToRow),
      stats: taskStatsToCards(result.stats),
    };
  }
  if (liveApi === 'myTasks') {
    const result = await listMyTasksRequest();
    return {
      rows: result.myTasks.map(myTaskToRow),
      stats: myTaskStatsToCards(result.stats),
    };
  }
  if (liveApi === 'taskAssignments') {
    const result = await listTaskAssignmentsRequest();
    return {
      rows: result.taskAssignments.map(taskAssignmentToRow),
      stats: taskAssignmentStatsToCards(result.stats),
    };
  }
  if (liveApi === 'timesheets') {
    const result = await listTimesheetsRequest();
    return {
      rows: result.timesheets.map(timesheetToRow),
      stats: timesheetStatsToCards(result.stats),
    };
  }
  if (liveApi === 'myTimesheets') {
    const result = await listMyTimesheetsRequest(
      options?.statusGroup ? { statusGroup: options.statusGroup } : undefined,
    );
    return {
      rows: result.myTimesheets.map(myTimesheetToRow),
      stats: myTimesheetStatsToCards(result.stats),
    };
  }
  if (liveApi === 'milestones') {
    const result = await listMilestonesRequest();
    return {
      rows: result.milestones.map(milestoneToRow),
      stats: milestoneStatsToCards(result.stats),
    };
  }
  if (liveApi === 'tickets') {
    const result = await listTicketsRequest();
    return {
      rows: result.tickets.map(ticketToRow),
      stats: ticketStatsToCards(result.stats),
    };
  }
  if (liveApi === 'ticketAssignments') {
    const result = await listTicketAssignmentsRequest();
    return {
      rows: result.ticketAssignments.map(ticketAssignmentToRow),
      stats: ticketAssignmentStatsToCards(result.stats),
    };
  }
  if (liveApi === 'sla') {
    const result = await listSlaPoliciesRequest();
    return {
      rows: result.slaPolicies.map(slaPolicyToRow),
      stats: slaStatsToCards(result.stats),
    };
  }
  if (liveApi === 'assets') {
    const result = await listAssetsRequest();
    return {
      rows: result.assets.map(assetToRow),
      stats: assetStatsToCards(result.stats),
    };
  }
  if (liveApi === 'assetAssignments') {
    const result = await listAssetAssignmentsRequest();
    return {
      rows: result.assetAssignments.map(assetAssignmentToRow),
      stats: assetAssignmentStatsToCards(result.stats),
    };
  }
  if (liveApi === 'maintenance') {
    const result = await listMaintenanceRequest();
    return {
      rows: result.maintenance.map(maintenanceToRow),
      stats: maintenanceStatsToCards(result.stats),
    };
  }
  if (liveApi === 'warranty') {
    const result = await listWarrantyRequest();
    return {
      rows: result.warranty.map(warrantyToRow),
      stats: warrantyStatsToCards(result.stats),
    };
  }
  if (liveApi === 'licenses') {
    const result = await listLicensesRequest();
    return {
      rows: result.licenses.map(licenseToRow),
      stats: licenseStatsToCards(result.stats),
    };
  }
  if (liveApi === 'invoices') {
    const result = await listInvoicesRequest();
    return {
      rows: result.invoices.map(invoiceToRow),
      stats: invoiceStatsToCards(result.stats),
    };
  }
  if (liveApi === 'purchases') {
    const result = await listPurchasesRequest();
    return {
      rows: result.purchases.map(purchaseToRow),
      stats: purchaseStatsToCards(result.stats),
    };
  }
  if (liveApi === 'vendors') {
    const result = await listVendorsRequest();
    return {
      rows: result.vendors.map(vendorToRow),
      stats: vendorStatsToCards(result.stats),
    };
  }
  if (liveApi === 'payments') {
    const result = await listPaymentsRequest();
    return {
      rows: result.payments.map(paymentToRow),
      stats: paymentStatsToCards(result.stats),
    };
  }
  if (liveApi === 'expenses') {
    const result = await listExpensesRequest();
    return {
      rows: result.expenses.map(expenseToRow),
      stats: expenseStatsToCards(result.stats),
    };
  }
  if (liveApi === 'banking') {
    const result = await listBankingRequest();
    return {
      rows: result.banking.map(bankingToRow),
      stats: bankingStatsToCards(result.stats),
    };
  }
  if (liveApi === 'contracts') {
    const result = await listContractsRequest();
    return {
      rows: result.contracts.map(contractToRow),
      stats: contractStatsToCards(result.stats),
    };
  }
  if (liveApi === 'policies') {
    const result = await listPoliciesRequest();
    return {
      rows: result.policies.map(policyToRow),
      stats: policyStatsToCards(result.stats),
    };
  }
  if (liveApi === 'offers') {
    const result = await listOffersRequest();
    return {
      rows: result.offers.map(offerToRow),
      stats: offerStatsToCards(result.stats),
    };
  }
  if (liveApi === 'audit') {
    const result = await listAuditLogsRequest();
    return {
      rows: result.auditLogs.map(auditToRow),
      stats: auditStatsToCards(result.stats),
    };
  }
  const result = await listQuotationsRequest();
  return {
    rows: result.quotations.map(quotationToRow),
    stats: quotationStatsToCards(result.stats),
  };
}

async function saveLiveModule(
  liveApi: LiveModuleId,
  mode: DialogMode,
  editingId: string | null,
  form: Record<string, string>,
): Promise<string | undefined> {
  if (liveApi === 'leads') {
    if (mode === 'edit' && editingId) {
      await updateLeadRequest(editingId, form);
    } else {
      await createLeadRequest(form);
    }
    return;
  }
  if (liveApi === 'customers') {
    if (mode === 'edit' && editingId) {
      await updateCustomerRequest(editingId, form);
    } else {
      await createCustomerRequest(form);
    }
    return;
  }
  if (liveApi === 'opportunities') {
    if (mode === 'edit' && editingId) {
      await updateOpportunityRequest(editingId, form);
    } else {
      await createOpportunityRequest(form);
    }
    return;
  }
  if (liveApi === 'followUps') {
    if (mode === 'edit' && editingId) {
      await updateFollowUpRequest(editingId, form);
    } else {
      await createFollowUpRequest(form);
    }
    return;
  }
  if (liveApi === 'projects') {
    if (mode === 'edit' && editingId) {
      await updateProjectRequest(editingId, form);
    } else {
      await createProjectRequest(form);
    }
    return;
  }
  if (liveApi === 'users') {
    if (mode === 'edit' && editingId) {
      await updateUserRequest(editingId, form);
      return undefined;
    }
    const created = await createUserRequest(form);
    if (created.emailSent) {
      return 'User created. Login credentials were emailed.';
    }
    const passwordNote = created.temporaryPassword
      ? ` Temporary password: ${created.temporaryPassword}`
      : '';
    return `User created, but the welcome email could not be sent.${passwordNote}`;
  }
  if (liveApi === 'departments') {
    if (mode === 'edit' && editingId) {
      await updateDepartmentRequest(editingId, form);
    } else {
      await createDepartmentRequest(form);
    }
    return;
  }
  if (liveApi === 'customFields') {
    if (mode === 'edit' && editingId) {
      await updateCustomFieldRequest(editingId, form);
    } else {
      await createCustomFieldRequest(form);
    }
    return;
  }
  if (liveApi === 'employees') {
    if (mode === 'edit' && editingId) {
      await updateEmployeeRequest(editingId, form);
      return undefined;
    }
    const created = await createEmployeeRequest(form);
    if (created.emailSent) {
      return 'Employee created. Login credentials were emailed.';
    }
    const passwordNote = created.temporaryPassword
      ? ` Temporary password: ${created.temporaryPassword}`
      : '';
    return `Employee created, but the welcome email could not be sent.${passwordNote}`;
  }
  if (liveApi === 'attendance') {
    if (mode === 'edit' && editingId) {
      await updateAttendanceRequest(editingId, form);
    } else {
      await createAttendanceRequest(form);
    }
    return;
  }
  if (liveApi === 'leave') {
    if (mode === 'edit' && editingId) {
      await updateLeaveRequest(editingId, form);
    } else {
      await createLeaveRequest(form);
    }
    return;
  }
  if (liveApi === 'myLeave') {
    if (mode === 'edit' && editingId) {
      await updateMyLeaveRequest(editingId, form);
    } else {
      await createMyLeaveRequest(form);
    }
    return;
  }
  if (liveApi === 'payroll') {
    if (mode === 'edit' && editingId) {
      await updatePayrollRequest(editingId, form);
    } else {
      await createPayrollRequest(form);
    }
    return;
  }
  if (liveApi === 'salarySlips') {
    if (mode === 'edit' && editingId) {
      await updateSalarySlipRequest(editingId, form);
    } else {
      await createSalarySlipRequest(form);
    }
    return;
  }
  if (liveApi === 'recruitment') {
    if (mode === 'edit' && editingId) {
      await updateRecruitmentRequest(editingId, form);
    } else {
      await createRecruitmentRequest(form);
    }
    return;
  }
  if (liveApi === 'tasks') {
    if (mode === 'edit' && editingId) {
      await updateTaskRequest(editingId, form);
    } else {
      await createTaskRequest(form);
    }
    return;
  }
  if (liveApi === 'myTasks') {
    if (mode === 'edit' && editingId) {
      await updateMyTaskRequest(editingId, form);
    } else {
      await createMyTaskRequest(form);
    }
    return;
  }
  if (liveApi === 'taskAssignments') {
    if (mode === 'edit' && editingId) {
      await updateTaskAssignmentRequest(editingId, form);
    } else {
      await createTaskAssignmentRequest(form);
    }
    return;
  }
  if (liveApi === 'timesheets') {
    if (mode === 'edit' && editingId) {
      await updateTimesheetRequest(editingId, form);
    } else {
      await createTimesheetRequest(form);
    }
    return;
  }
  if (liveApi === 'myTimesheets') {
    if (mode === 'edit' && editingId) {
      await updateMyTimesheetRequest(editingId, form);
    } else {
      await createMyTimesheetRequest(form);
    }
    return;
  }
  if (liveApi === 'milestones') {
    if (mode === 'edit' && editingId) {
      await updateMilestoneRequest(editingId, form);
    } else {
      await createMilestoneRequest(form);
    }
    return;
  }
  if (liveApi === 'tickets') {
    if (mode === 'edit' && editingId) {
      await updateTicketRequest(editingId, form);
    } else {
      await createTicketRequest(form);
    }
    return;
  }
  if (liveApi === 'ticketAssignments') {
    if (mode === 'edit' && editingId) {
      await updateTicketAssignmentRequest(editingId, form);
    } else {
      await createTicketAssignmentRequest(form);
    }
    return;
  }
  if (liveApi === 'sla') {
    if (mode === 'edit' && editingId) {
      await updateSlaPolicyRequest(editingId, form);
    } else {
      await createSlaPolicyRequest(form);
    }
    return;
  }
  if (liveApi === 'assets') {
    if (mode === 'edit' && editingId) {
      await updateAssetRequest(editingId, form);
    } else {
      await createAssetRequest(form);
    }
    return;
  }
  if (liveApi === 'assetAssignments') {
    if (mode === 'edit' && editingId) {
      await updateAssetAssignmentRequest(editingId, form);
    } else {
      await createAssetAssignmentRequest(form);
    }
    return;
  }
  if (liveApi === 'maintenance') {
    if (mode === 'edit' && editingId) {
      await updateMaintenanceRequest(editingId, form);
    } else {
      await createMaintenanceRequest(form);
    }
    return;
  }
  if (liveApi === 'warranty') {
    if (mode === 'edit' && editingId) {
      await updateWarrantyRequest(editingId, form);
    } else {
      await createWarrantyRequest(form);
    }
    return;
  }
  if (liveApi === 'licenses') {
    if (mode === 'edit' && editingId) {
      await updateLicenseRequest(editingId, form);
    } else {
      await createLicenseRequest(form);
    }
    return;
  }
  if (liveApi === 'invoices') {
    if (mode === 'edit' && editingId) {
      await updateInvoiceRequest(editingId, form);
    } else {
      await createInvoiceRequest(form);
    }
    return;
  }
  if (liveApi === 'purchases') {
    if (mode === 'edit' && editingId) {
      await updatePurchaseRequest(editingId, form);
    } else {
      await createPurchaseRequest(form);
    }
    return;
  }
  if (liveApi === 'vendors') {
    if (mode === 'edit' && editingId) {
      await updateVendorRequest(editingId, form);
    } else {
      await createVendorRequest(form);
    }
    return;
  }
  if (liveApi === 'payments') {
    if (mode === 'edit' && editingId) {
      await updatePaymentRequest(editingId, form);
    } else {
      await createPaymentRequest(form);
    }
    return;
  }
  if (liveApi === 'expenses') {
    if (mode === 'edit' && editingId) {
      await updateExpenseRequest(editingId, form);
    } else {
      await createExpenseRequest(form);
    }
    return;
  }
  if (liveApi === 'banking') {
    if (mode === 'edit' && editingId) {
      await updateBankingRequest(editingId, form);
    } else {
      await createBankingRequest(form);
    }
    return;
  }
  if (liveApi === 'contracts') {
    if (mode === 'edit' && editingId) {
      await updateContractRequest(editingId, form);
    } else {
      await createContractRequest(form);
    }
    return;
  }
  if (liveApi === 'policies') {
    if (mode === 'edit' && editingId) {
      await updatePolicyRequest(editingId, form);
    } else {
      await createPolicyRequest(form);
    }
    return;
  }
  if (liveApi === 'offers') {
    if (mode === 'edit' && editingId) {
      await updateOfferRequest(editingId, form);
    } else {
      await createOfferRequest(form);
    }
    return;
  }
  if (liveApi === 'audit') {
    throw new Error('Audit logs are read-only');
  }
  if (mode === 'edit' && editingId) {
    await updateQuotationRequest(editingId, form);
  } else {
    await createQuotationRequest(form);
  }
}

async function deleteLiveModule(liveApi: LiveModuleId, id: string): Promise<void> {
  if (liveApi === 'leads') {
    await deleteLeadRequest(id);
    return;
  }
  if (liveApi === 'customers') {
    await deleteCustomerRequest(id);
    return;
  }
  if (liveApi === 'opportunities') {
    await deleteOpportunityRequest(id);
    return;
  }
  if (liveApi === 'followUps') {
    await deleteFollowUpRequest(id);
    return;
  }
  if (liveApi === 'projects') {
    await deleteProjectRequest(id);
    return;
  }
  if (liveApi === 'users') {
    await deleteUserRequest(id);
    return;
  }
  if (liveApi === 'departments') {
    await deleteDepartmentRequest(id);
    return;
  }
  if (liveApi === 'customFields') {
    await deleteCustomFieldRequest(id);
    return;
  }
  if (liveApi === 'employees') {
    await deleteEmployeeRequest(id);
    return;
  }
  if (liveApi === 'attendance') {
    await deleteAttendanceRequest(id);
    return;
  }
  if (liveApi === 'leave') {
    await deleteLeaveRequest(id);
    return;
  }
  if (liveApi === 'myLeave') {
    await deleteMyLeaveRequest(id);
    return;
  }
  if (liveApi === 'payroll') {
    await deletePayrollRequest(id);
    return;
  }
  if (liveApi === 'salarySlips') {
    await deleteSalarySlipRequest(id);
    return;
  }
  if (liveApi === 'recruitment') {
    await deleteRecruitmentRequest(id);
    return;
  }
  if (liveApi === 'tasks') {
    await deleteTaskRequest(id);
    return;
  }
  if (liveApi === 'myTasks') {
    await deleteMyTaskRequest(id);
    return;
  }
  if (liveApi === 'taskAssignments') {
    await deleteTaskAssignmentRequest(id);
    return;
  }
  if (liveApi === 'timesheets') {
    await deleteTimesheetRequest(id);
    return;
  }
  if (liveApi === 'myTimesheets') {
    await deleteMyTimesheetRequest(id);
    return;
  }
  if (liveApi === 'milestones') {
    await deleteMilestoneRequest(id);
    return;
  }
  if (liveApi === 'tickets') {
    await deleteTicketRequest(id);
    return;
  }
  if (liveApi === 'ticketAssignments') {
    await deleteTicketAssignmentRequest(id);
    return;
  }
  if (liveApi === 'sla') {
    await deleteSlaPolicyRequest(id);
    return;
  }
  if (liveApi === 'assets') {
    await deleteAssetRequest(id);
    return;
  }
  if (liveApi === 'assetAssignments') {
    await deleteAssetAssignmentRequest(id);
    return;
  }
  if (liveApi === 'maintenance') {
    await deleteMaintenanceRequest(id);
    return;
  }
  if (liveApi === 'warranty') {
    await deleteWarrantyRequest(id);
    return;
  }
  if (liveApi === 'licenses') {
    await deleteLicenseRequest(id);
    return;
  }
  if (liveApi === 'invoices') {
    await deleteInvoiceRequest(id);
    return;
  }
  if (liveApi === 'purchases') {
    await deletePurchaseRequest(id);
    return;
  }
  if (liveApi === 'vendors') {
    await deleteVendorRequest(id);
    return;
  }
  if (liveApi === 'payments') {
    await deletePaymentRequest(id);
    return;
  }
  if (liveApi === 'expenses') {
    await deleteExpenseRequest(id);
    return;
  }
  if (liveApi === 'banking') {
    await deleteBankingRequest(id);
    return;
  }
  if (liveApi === 'contracts') {
    await deleteContractRequest(id);
    return;
  }
  if (liveApi === 'policies') {
    await deletePolicyRequest(id);
    return;
  }
  if (liveApi === 'offers') {
    await deleteOfferRequest(id);
    return;
  }
  if (liveApi === 'audit') {
    throw new Error('Audit logs are read-only');
  }
  await deleteQuotationRequest(id);
}

function liveModuleErrorLabel(liveApi: LiveModuleId, action: 'load' | 'save' | 'delete'): string {
  const noun =
    liveApi === 'leads'
      ? 'lead'
      : liveApi === 'customers'
        ? 'customer'
        : liveApi === 'opportunities'
          ? 'opportunity'
          : liveApi === 'followUps'
            ? 'follow-up'
            : liveApi === 'projects'
              ? 'project'
              : liveApi === 'users'
                ? 'user'
                : liveApi === 'departments'
                  ? 'department'
                  : liveApi === 'customFields'
                    ? 'custom field'
                    : liveApi === 'employees'
                      ? 'employee'
                      : liveApi === 'attendance'
                        ? 'attendance record'
                        : liveApi === 'leave'
                          ? 'leave request'
                          : liveApi === 'myLeave'
                            ? 'leave request'
                            : liveApi === 'payroll'
                              ? 'payroll run'
                              : liveApi === 'salarySlips'
                                ? 'salary slip'
                                : liveApi === 'recruitment'
                                  ? 'job posting'
                                  : liveApi === 'tasks'
                                    ? 'task'
                                    : liveApi === 'myTasks'
                                      ? 'personal task'
                                      : liveApi === 'taskAssignments'
                                        ? 'task assignment'
                                        : liveApi === 'timesheets'
                                          ? 'timesheet'
                                          : liveApi === 'myTimesheets'
                                            ? 'timesheet entry'
                                            : liveApi === 'milestones'
                                              ? 'milestone'
                                              : liveApi === 'tickets'
                                                ? 'ticket'
                                                : liveApi === 'ticketAssignments'
                                                  ? 'ticket assignment'
                                                  : liveApi === 'sla'
                                                    ? 'SLA policy'
                                                    : liveApi === 'assets'
                                                      ? 'asset'
                                                  : liveApi === 'assetAssignments'
                                                    ? 'asset assignment'
                                                    : liveApi === 'maintenance'
                                                      ? 'maintenance record'
                                                      : liveApi === 'warranty'
                                                        ? 'warranty'
                                                        : liveApi === 'licenses'
                                                          ? 'license'
                                                          : liveApi === 'invoices'
                                                      ? 'invoice'
                                                      : liveApi === 'purchases'
                                                        ? 'purchase order'
                                                        : liveApi === 'vendors'
                                                          ? 'vendor'
                                                          : liveApi === 'payments'
                                                          ? 'payment'
                                                          : liveApi === 'expenses'
                                                            ? 'expense'
                                                            : liveApi === 'banking'
                                                              ? 'bank account'
                                                              : liveApi === 'contracts'
                                                                ? 'contract'
                                                                : liveApi === 'policies'
                                                                  ? 'policy'
                                                                  : liveApi === 'offers'
                                                                    ? 'offer'
                                                                    : liveApi === 'audit'
                                                                      ? 'audit log'
                                                                      : 'quotation';
  if (action === 'load') {
    if (liveApi === 'sla') {
      return 'Could not load SLA policies';
    }
    if (liveApi === 'assetAssignments') {
      return 'Could not load asset assignments';
    }
    if (liveApi === 'maintenance') {
      return 'Could not load maintenance records';
    }
    if (liveApi === 'warranty') {
      return 'Could not load warranties';
    }
    if (liveApi === 'licenses') {
      return 'Could not load licenses';
    }
    if (liveApi === 'contracts') {
      return 'Could not load contracts';
    }
    if (liveApi === 'policies') {
      return 'Could not load policies';
    }
    if (liveApi === 'offers') {
      return 'Could not load offers';
    }
    if (liveApi === 'audit') {
      return 'Could not load audit logs';
    }
    if (liveApi === 'myTasks') {
      return 'Could not load my tasks';
    }
    if (liveApi === 'myTimesheets') {
      return 'Could not load my timesheets';
    }
    if (liveApi === 'myLeave') {
      return 'Could not load leave requests';
    }
    return `Could not load ${noun}s`;
  }
  if (action === 'save') {
    return `Could not save ${noun}`;
  }
  return `Could not delete ${noun}`;
}

function liveModuleDeleteMessage(liveApi: LiveModuleId): string {
  if (liveApi === 'leads') {
    return 'This permanently removes the lead.';
  }
  if (liveApi === 'customers') {
    return 'This permanently removes the customer.';
  }
  if (liveApi === 'opportunities') {
    return 'This permanently removes the opportunity.';
  }
  if (liveApi === 'followUps') {
    return 'This permanently removes the follow-up.';
  }
  if (liveApi === 'projects') {
    return 'This permanently removes the project.';
  }
  if (liveApi === 'users') {
    return 'This permanently removes the login account.';
  }
  if (liveApi === 'departments') {
    return 'This permanently removes the department.';
  }
  if (liveApi === 'customFields') {
    return 'This permanently removes the custom field definition.';
  }
  if (liveApi === 'employees') {
    return 'This permanently removes the employee record and linked login account.';
  }
  if (liveApi === 'attendance') {
    return 'This permanently removes the attendance record.';
  }
  if (liveApi === 'leave') {
    return 'This permanently removes the leave request.';
  }
  if (liveApi === 'myLeave') {
    return 'This permanently removes the leave request.';
  }
  if (liveApi === 'payroll') {
    return 'This permanently removes the payroll run and linked salary slips.';
  }
  if (liveApi === 'salarySlips') {
    return 'This permanently removes the salary slip.';
  }
  if (liveApi === 'recruitment') {
    return 'This permanently removes the job posting.';
  }
  if (liveApi === 'tasks') {
    return 'This permanently removes the task.';
  }
  if (liveApi === 'myTasks') {
    return 'This permanently removes the personal task.';
  }
  if (liveApi === 'taskAssignments') {
    return 'This permanently removes the task assignment.';
  }
  if (liveApi === 'timesheets') {
    return 'This permanently removes the timesheet.';
  }
  if (liveApi === 'myTimesheets') {
    return 'This permanently removes the timesheet entry.';
  }
  if (liveApi === 'milestones') {
    return 'This permanently removes the milestone.';
  }
  if (liveApi === 'tickets') {
    return 'This permanently removes the ticket.';
  }
  if (liveApi === 'ticketAssignments') {
    return 'This permanently removes the ticket assignment.';
  }
  if (liveApi === 'sla') {
    return 'This permanently removes the SLA policy.';
  }
  if (liveApi === 'assets') {
    return 'This permanently removes the asset.';
  }
  if (liveApi === 'assetAssignments') {
    return 'This permanently removes the asset assignment.';
  }
  if (liveApi === 'maintenance') {
    return 'This permanently removes the maintenance record.';
  }
  if (liveApi === 'warranty') {
    return 'This permanently removes the warranty.';
  }
  if (liveApi === 'licenses') {
    return 'This permanently removes the license.';
  }
  if (liveApi === 'invoices') {
    return 'This permanently removes the invoice.';
  }
  if (liveApi === 'purchases') {
    return 'This permanently removes the purchase order.';
  }
  if (liveApi === 'vendors') {
    return 'This permanently removes the vendor.';
  }
  if (liveApi === 'payments') {
    return 'This permanently removes the payment record.';
  }
  if (liveApi === 'expenses') {
    return 'This permanently removes the expense.';
  }
  if (liveApi === 'banking') {
    return 'This permanently removes the bank account.';
  }
  if (liveApi === 'contracts') {
    return 'This permanently removes the contract.';
  }
  if (liveApi === 'policies') {
    return 'This permanently removes the policy.';
  }
  if (liveApi === 'offers') {
    return 'This permanently removes the offer / proposal.';
  }
  if (liveApi === 'audit') {
    return 'Audit logs cannot be deleted.';
  }
  return 'This permanently removes the quotation.';
}

export function ListModulePage({ moduleId }: ListModulePageProps) {
  return <ListModuleBody key={moduleId} moduleId={moduleId} />;
}

function ListModuleBody({ moduleId }: ListModulePageProps) {
  const definition = MODULES[moduleId];
  const liveApi = liveModuleId(moduleId);
  const live = liveApi !== null;
  const readOnlyLive = liveApi === 'audit';
  const directoryOnlyLive = liveApi === 'employees';
  const previewOnly = moduleId === 'leads' && isDemoSession();
  const authUser = useAppSelector((state) => state.auth.user);
  const userPermissions = authUser?.permissions;
  const userRole = authUser?.role;
  const timesheetSubmitterOnly =
    moduleId === 'myTimesheets' &&
    (userRole === AppRole.EMPLOYEE || userRole === AppRole.SALES_EXECUTIVE);
  const leaveSubmitterOnly =
    moduleId === 'myLeave' &&
    (userRole === AppRole.EMPLOYEE ||
      userRole === AppRole.SALES_EXECUTIVE ||
      userRole === AppRole.PROJECT_MANAGER);
  const timesheetManagerFilter =
    moduleId === 'myTimesheets' &&
    (userRole === AppRole.PROJECT_MANAGER ||
      userRole === AppRole.SALES_MANAGER ||
      userRole === AppRole.ADMIN ||
      userRole === AppRole.SUPER_ADMIN);
  const leaveApproverActions =
    moduleId === 'myLeave' &&
    (userRole === AppRole.HR_MANAGER ||
      userRole === AppRole.ADMIN ||
      userRole === AppRole.SUPER_ADMIN);
  const timesheetApproverActions = timesheetManagerFilter;
  const [rows, setRows] = useState<TableRow[]>(live ? [] : (definition?.rows ?? []));
  const [stats, setStats] = useState<StatDef[]>(definition?.stats ?? []);
  const [loading, setLoading] = useState(live);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<DialogMode>('create');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<TableRow | null>(null);
  const [listStatusGroup, setListStatusGroup] = useState<'' | 'pending' | 'approved'>('');
  const [referenceOptions, setReferenceOptions] = useState<Partial<Record<ReferenceKey, string[]>>>(
    {},
  );
  const [taskAssignmentRoleByAssignee, setTaskAssignmentRoleByAssignee] = useState<
    Record<string, string>
  >({});

  const requiredReferenceKeys = useMemo(() => {
    if (!definition) {
      return [] as ReferenceKey[];
    }
    const keys = referenceKeysForModule(definition);
    const accessible = filterAccessibleReferenceKeys(keys, userPermissions, userRole);
    return referenceKeysWithModuleOverrides(accessible, moduleId);
  }, [definition, moduleId, userPermissions, userRole]);

  useEffect(() => {
    if (requiredReferenceKeys.length === 0) {
      return;
    }
    if (isDemoSession() || !liveApi) {
      setReferenceOptions(mockReferenceOptions(requiredReferenceKeys));
      return;
    }

    let cancelled = false;
    void fetchReferenceOptions(requiredReferenceKeys, moduleId)
      .then((options) => {
        if (!cancelled) {
          setReferenceOptions(options);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setReferenceOptions({});
        }
      });

    return () => {
      cancelled = true;
    };
  }, [liveApi, moduleId, requiredReferenceKeys]);

  useEffect(() => {
    if (moduleId !== 'taskAssignments') {
      return;
    }

    let cancelled = false;
    void listTaskAssignmentAssigneeOptionsRequest()
      .then((assignees) => {
        if (cancelled) {
          return;
        }
        setTaskAssignmentRoleByAssignee(
          Object.fromEntries(
            assignees.map((assignee) => [assignee.name, assignee.role]),
          ),
        );
      })
      .catch(() => {
        if (!cancelled) {
          setTaskAssignmentRoleByAssignee({});
        }
      });

    return () => {
      cancelled = true;
    };
  }, [moduleId]);

  const ready = useMemo(() => Boolean(definition), [definition]);
  const dialogFields = useMemo(() => {
    if (!definition) {
      return [] as FieldDef[];
    }

    function withBankingOptions(fields: FieldDef[]): FieldDef[] {
      return fields.map((field) => {
        if (field.name === 'type') {
          const options = ['Operating', 'Payroll'];
          const current = String(form[field.name] ?? '');
          if (current && !options.includes(current)) {
            options.unshift(current);
          }
          return { ...field, type: 'select' as const, options };
        }
        return field;
      });
    }

    let fields =
      mode === 'edit'
        ? fieldsForEdit(
            definition,
            moduleId,
            rows.find((item) => String(item.id) === editingId),
          )
        : fieldsForCreate(definition, moduleId);

    if (moduleId === 'contracts') {
      fields = fields.filter((field) => field.name !== 'type');
    }
    if (moduleId === 'policies') {
      fields = fields.filter((field) => field.name !== 'updated');
    }
    if (moduleId === 'myTasks') {
      fields = fields.filter((field) => field.name !== 'assignee');
    }
    if (moduleId === 'myTimesheets') {
      fields = fields.filter(
        (field) => field.name !== 'status' && field.name !== 'employee' && field.name !== 'hours',
      );
      fields = fields.map((field) =>
        field.name === 'date' ? { ...field, readOnly: true } : field,
      );
    }
    if (moduleId === 'myLeave') {
      // Status is system-managed (PENDING on create; Admin/PM approve via HR Leave).
      fields = fields.filter((field) => field.name !== 'status');
    }
    if (moduleId === 'tickets') {
      // Status OPEN on create; agent = project manager / team lead; createdBy hidden on create.
      if (mode === 'create') {
        fields = fields.filter(
          (field) =>
            field.name !== 'status' &&
            field.name !== 'agent' &&
            field.name !== 'createdBy' &&
            field.name !== 'employee',
        );
      }
      fields = fields.filter(
        (field) =>
          field.name !== 'sla' &&
          field.name !== 'employee',
      );
      fields = fields.map((field) => {
        if (field.name === 'createdBy') {
          return { ...field, readOnly: true };
        }
        if (mode === 'edit' && field.name === 'agent') {
          return { ...field, readOnly: true };
        }
        return field;
      });
      if (
        mode === 'edit' &&
        (userRole === AppRole.EMPLOYEE ||
          userRole === AppRole.SALES_EXECUTIVE)
      ) {
        fields = fields.filter((field) => field.name === 'status');
      }
    }
    if (moduleId === 'ticketAssignments') {
      // Agent = Team Lead (auto); assigned date is system-set and read-only.
      fields = fields.filter(
        (field) =>
          field.name !== 'agent' &&
          field.name !== 'queue' &&
          field.name !== 'since' &&
          field.name !== 'assignedDate' &&
          (mode !== 'create' || field.name !== 'status'),
      );
    }
    if (moduleId === 'sla') {
      // Compliance is derived from priority — not editable.
      fields = fields.filter((field) => field.name !== 'compliance');
      fields = fields.map((field) => {
        if (field.name === 'firstResponse' || field.name === 'resolution') {
          return { ...field, type: 'number' as const };
        }
        return field;
      });
    }
    if (moduleId === 'banking') {
      fields = withBankingOptions(fields);
    }
    if (moduleId === 'customFields') {
      fields = applyCustomFieldDropdowns(fields, form);
    } else if (requiredReferenceKeys.length > 0) {
      fields = applyReferenceDropdowns(fields, referenceOptions, form, moduleId);
    }
    if (moduleId === 'taskAssignments') {
      fields = fields.map((field) =>
        field.name === 'assignee'
          ? { ...field, options: referenceOptions.users ?? [] }
          : field,
      );
    }
    fields = applyManualEntryForCreate(fields, moduleId, mode);
    fields = filterFieldsByAccess(fields, userPermissions, userRole, moduleId);
    return fields;
  }, [
    definition,
    editingId,
    form,
    mode,
    moduleId,
    referenceOptions,
    requiredReferenceKeys,
    rows,
    userPermissions,
    userRole,
  ]);

  useEffect(() => {
    if (!liveApi) {
      return;
    }

    const activeLiveApi = liveApi;
    let cancelled = false;

    async function loadLiveModule() {
      setLoading(true);
      setError(null);
      try {
        const result = await refreshLiveModule(activeLiveApi, {
          statusGroup:
            activeLiveApi === 'myTimesheets' || activeLiveApi === 'myLeave'
              ? listStatusGroup
              : undefined,
        });
        if (cancelled) {
          return;
        }
        setRows(result.rows);
        setStats(result.stats);
      } catch (caught: unknown) {
        if (!cancelled) {
          setError(getApiErrorMessage(caught, liveModuleErrorLabel(activeLiveApi, 'load')));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadLiveModule();
    return () => {
      cancelled = true;
    };
  }, [liveApi, listStatusGroup]);

  if (!ready || !definition) {
    return <Alert severity="error">Unknown module.</Alert>;
  }

  function openCreate() {
    setMode('create');
    setEditingId(null);
    setError(null);
    setOpen(true);

    if (liveApi === 'myTimesheets') {
      const todayIso = toIsoDateLocal(new Date());
      setForm({
        project: '',
        date: todayIso,
        login: '',
        logout: '',
      });
      return;
    }

    if (liveApi === 'tickets') {
      setForm({});
      return;
    }

    setForm({});
  }

  async function reloadMyTimesheets() {
    const result = await listMyTimesheetsRequest(
      listStatusGroup ? { statusGroup: listStatusGroup } : undefined,
    );
    setRows(result.myTimesheets.map(myTimesheetToRow));
    setStats(myTimesheetStatsToCards(result.stats));
  }

  async function reloadMyLeave() {
    const result = await listMyLeaveRequest(
      listStatusGroup ? { statusGroup: listStatusGroup } : undefined,
    );
    setRows(result.myLeaveRequests.map(myLeaveToRow));
    setStats(myLeaveStatsToCards(result.stats));
  }

  async function handleApproveTimesheet(row: TableRow) {
    setSaving(true);
    setError(null);
    try {
      await approveMyTimesheetRequest(String(row.id));
      await reloadMyTimesheets();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not approve timesheet'));
    } finally {
      setSaving(false);
    }
  }

  async function handleRevertTimesheet(row: TableRow) {
    setSaving(true);
    setError(null);
    try {
      await revertMyTimesheetRequest(String(row.id));
      await reloadMyTimesheets();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not revert timesheet'));
    } finally {
      setSaving(false);
    }
  }

  async function handleApproveLeave(row: TableRow) {
    setSaving(true);
    setError(null);
    try {
      await approveMyLeaveRequest(String(row.id));
      await reloadMyLeave();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not approve leave request'));
    } finally {
      setSaving(false);
    }
  }

  async function handleRevertLeave(row: TableRow) {
    setSaving(true);
    setError(null);
    try {
      await revertMyLeaveRequest(String(row.id));
      await reloadMyLeave();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not revert leave request'));
    } finally {
      setSaving(false);
    }
  }

  function openEdit(row: TableRow) {
    const fields = fieldsForEdit(definition, moduleId, row);
    const nextForm: Record<string, string> = {};
    for (const field of fields) {
      if (moduleId === 'myTimesheets' && field.name === 'login') {
        nextForm.login = String(row.loginValue ?? '');
        continue;
      }
      if (moduleId === 'myTimesheets' && field.name === 'logout') {
        nextForm.logout = String(row.logoutValue ?? '');
        continue;
      }
      if (
        moduleId === 'sla' &&
        (field.name === 'firstResponse' || field.name === 'resolution')
      ) {
        nextForm[field.name] = hoursFieldInputValue(String(row[field.name] ?? ''));
        continue;
      }
      nextForm[field.name] = String(row[field.name] ?? '');
    }
    setMode('edit');
    setEditingId(String(row.id));
    setForm(nextForm);
    setOpen(true);
  }

  function closeDialog() {
    setOpen(false);
    setEditingId(null);
    setForm({});
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (liveApi) {
      if (liveApi === 'sla') {
        const firstHours = Number(String(form.firstResponse ?? '').trim());
        const resolutionHours = Number(String(form.resolution ?? '').trim());
        if (
          Number.isFinite(firstHours) &&
          Number.isFinite(resolutionHours) &&
          firstHours >= resolutionHours
        ) {
          setError('First response must be less than resolution');
          return;
        }
      }
      if (liveApi === 'myTimesheets' && !isTimesheetDateWritable(String(form.date ?? ''))) {
        setError('Timesheet date cannot be in the future.');
        return;
      }
      setSaving(true);
      setError(null);
      setNotice(null);
      try {
        const payload =
          liveApi === 'tickets' &&
          mode === 'edit' &&
          (userRole === AppRole.EMPLOYEE ||
            userRole === AppRole.SALES_EXECUTIVE)
            ? { status: form.status ?? '' }
            : form;
        const createdNotice = await saveLiveModule(liveApi, mode, editingId, payload);
        const result = await refreshLiveModule(liveApi, {
          statusGroup:
            liveApi === 'myTimesheets' || liveApi === 'myLeave' ? listStatusGroup : undefined,
        });
        setRows(result.rows);
        setStats(result.stats);
        closeDialog();
        if (createdNotice) {
          setNotice(createdNotice);
        }
      } catch (caught: unknown) {
        setError(getApiErrorMessage(caught, liveModuleErrorLabel(liveApi, 'save')));
      } finally {
        setSaving(false);
      }
      return;
    }

    if (previewOnly) {
      setError(
        'This lead was not stored in PostgreSQL. Sign out of preview, then sign in with a registered account.',
      );
    }

    if (mode === 'edit' && editingId) {
      setRows((current) =>
        current.map((row) => (String(row.id) === editingId ? { ...row, ...form } : row)),
      );
    } else {
      const id = `${moduleId.slice(0, 2).toUpperCase()}-${Date.now().toString().slice(-4)}`;
      setRows((current) => [{ id, status: 'NEW', ...form }, ...current]);
    }
    closeDialog();
  }

  async function confirmDelete() {
    if (!deleteTarget) {
      return;
    }

    if (liveApi) {
      setSaving(true);
      setError(null);
      try {
        await deleteLiveModule(liveApi, String(deleteTarget.id));
        const result = await refreshLiveModule(liveApi);
        setRows(result.rows);
        setStats(result.stats);
        setDeleteTarget(null);
      } catch (caught: unknown) {
        setError(getApiErrorMessage(caught, liveModuleErrorLabel(liveApi, 'delete')));
      } finally {
        setSaving(false);
      }
      return;
    }

    setRows((current) => current.filter((row) => String(row.id) !== String(deleteTarget.id)));
    setDeleteTarget(null);
  }

  const ModuleIcon = MODULE_ICONS[moduleId] ?? SpaceDashboardOutlined;

  return (
    <Box>
      <PageHeader
        title={definition.title}
        subtitle={definition.subtitle}
        icon={ModuleIcon}
        iconColor="#0d47a1"
        actions={
          definition.createLabel ? (
            <Button
              variant="contained"
              startIcon={<AddOutlined />}
              onClick={() => {
                if (readOnlyLive) {
                  exportAuditLogsCsv(definition.columns, rows);
                  return;
                }
                openCreate();
              }}
            >
              {definition.createLabel}
            </Button>
          ) : null
        }
      />
      {previewOnly ? (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Preview mode is on. New leads stay on this screen only and are not stored in PostgreSQL.
          Sign out, then sign in with a registered account.
        </Alert>
      ) : null}
      {error ? (
        <Alert severity={previewOnly ? 'warning' : 'error'} sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      {notice ? (
        <Alert
          severity={notice.includes('could not be sent') ? 'warning' : 'success'}
          sx={{ mb: 2 }}
          onClose={() => setNotice(null)}
        >
          {notice}
        </Alert>
      ) : null}
      {stats.length > 0 ? (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {stats.map((stat, index) => (
            <Grid key={stat.label} size={{ xs: 12, sm: 6, md: 3 }}>
              <StatCard
                label={stat.label}
                value={stat.value}
                icon={ModuleIcon}
                color={STAT_COLORS[index % STAT_COLORS.length]}
              />
            </Grid>
          ))}
        </Grid>
      ) : null}
      {timesheetManagerFilter || leaveApproverActions ? (
        <Box sx={{ mb: 2, maxWidth: 280 }}>
          <TextField
            select
            label="Status"
            size="small"
            fullWidth
            value={listStatusGroup}
            onChange={(event) =>
              setListStatusGroup(event.target.value as '' | 'pending' | 'approved')
            }
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="approved">Approved</MenuItem>
          </TextField>
        </Box>
      ) : null}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <DataTable
          columns={
            timesheetSubmitterOnly || leaveSubmitterOnly
              ? definition.columns.filter((column) => column.key !== 'employee')
              : definition.columns
          }
          rows={rows}
          searchPlaceholder={`Search ${definition.title.toLowerCase()}`}
          onEdit={
            readOnlyLive || directoryOnlyLive || leaveSubmitterOnly || leaveApproverActions
              ? undefined
              : openEdit
          }
          canEditRow={
            moduleId === 'myTimesheets'
              ? (row) =>
                  String(row.status ?? '').toUpperCase() === 'DRAFT' &&
                  isTimesheetDateWritable(String(row.date ?? ''))
              : moduleId === 'tickets' &&
                  (userRole === AppRole.EMPLOYEE ||
                    userRole === AppRole.SALES_EXECUTIVE)
                ? (row) =>
                    String(row.assignedTo ?? '') ===
                    `${authUser?.firstName ?? ''} ${authUser?.lastName ?? ''}`.trim()
              : undefined
          }
          onDelete={
            readOnlyLive ||
            directoryOnlyLive ||
            moduleId === 'myTimesheets' ||
            leaveSubmitterOnly ||
            leaveApproverActions
              ? undefined
              : setDeleteTarget
          }
          onApprove={
            timesheetApproverActions
              ? (row) => void handleApproveTimesheet(row)
              : leaveApproverActions
                ? (row) => void handleApproveLeave(row)
                : undefined
          }
          onRevert={
            timesheetApproverActions
              ? (row) => void handleRevertTimesheet(row)
              : leaveApproverActions
                ? (row) => void handleRevertLeave(row)
                : undefined
          }
        />
      )}
      <Dialog open={open} onClose={closeDialog} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={(event) => void handleSubmit(event)}>
          <DialogTitle>
            {mode === 'edit'
              ? `Edit ${definition.title.replace(/s$/, '')}`
              : definition.createLabel}
          </DialogTitle>
          <DialogContent>
            {error ? (
              <Alert severity={previewOnly ? 'warning' : 'error'} sx={{ mt: 1, mb: 1 }}>
                {error}
              </Alert>
            ) : null}
            {dialogFields.length === 0 ? (
              <Alert severity="info" sx={{ mt: 1 }}>
                No editable fields are configured for this action.
              </Alert>
            ) : (
              (() => {
                const renderedGroups = new Set<string>();
                return dialogFields.map((field) => {
                  if (field.rowGroup) {
                    if (renderedGroups.has(field.rowGroup)) {
                      return null;
                    }
                    renderedGroups.add(field.rowGroup);
                    const groupFields = dialogFields.filter(
                      (item) => item.rowGroup === field.rowGroup,
                    );
                    return (
                      <Grid container spacing={2} key={field.rowGroup} sx={{ mt: 0.5 }}>
                        {groupFields.map((groupField) => {
                          const FieldIcon = iconForField(groupField.name, groupField.label);
                          const isRequired = isFormFieldRequired(
                            groupField.name,
                            mode,
                            userPermissions,
                            userRole,
                            moduleId,
                          );
                          const isTimesheetShift =
                            moduleId === 'myTimesheets' &&
                            (groupField.name === 'login' || groupField.name === 'logout');
                          if (isTimesheetShift) {
                            return (
                              <Grid key={groupField.name} size={{ xs: 12, sm: 6 }}>
                                <TextField
                                  label={groupField.label}
                                  type="time"
                                  value={form[groupField.name] ?? ''}
                                  onChange={(event) => {
                                    const value = event.target.value;
                                    setForm((current) => ({
                                      ...current,
                                      [groupField.name]: value,
                                    }));
                                  }}
                                  fullWidth
                                  margin="normal"
                                  required={isRequired}
                                  disabled={Boolean(field.readOnly)}
                                  slotProps={{
                                    htmlInput: { step: 60 },
                                    input: {
                                      startAdornment: (
                                        <InputAdornment position="start">
                                          <FieldIcon fontSize="small" color="action" />
                                        </InputAdornment>
                                      ),
                                    },
                                  }}
                                />
                              </Grid>
                            );
                          }

                          return (
                            <Grid key={groupField.name} size={{ xs: 12, sm: 6 }}>
                              <TextField
                                label={groupField.label}
                                type="time"
                                value={form[groupField.name] ?? ''}
                                onChange={(event) =>
                                  setForm((current) => ({
                                    ...current,
                                    [groupField.name]: event.target.value,
                                  }))
                                }
                                fullWidth
                                margin="normal"
                                required={isRequired}
                                slotProps={{
                                  inputLabel: { shrink: true },
                                  input: {
                                    startAdornment: (
                                      <InputAdornment position="start">
                                        <FieldIcon fontSize="small" color="action" />
                                      </InputAdornment>
                                    ),
                                  },
                                }}
                              />
                            </Grid>
                          );
                        })}
                      </Grid>
                    );
                  }

                  const options =
                    field.type === 'text'
                      ? undefined
                      : (field.options ??
                        optionsForField(field.name, form[field.name], moduleId));
                  const isSelect = field.type === 'select' || Boolean(options?.length);
                  const FieldIcon = iconForField(field.name, field.label);
                  const isRequired = isFormFieldRequired(
                    field.name,
                    mode,
                    userPermissions,
                    userRole,
                    moduleId,
                  );
                  const selectPlaceholder =
                    moduleId === 'customFields'
                      ? customFieldSelectPlaceholder(field.name, field.label)
                      : selectPlaceholderForField(field.name, field.label);
                  if (isDateField(field.name, field.label, field.type)) {
                    return (
                      <DatePickerField
                        key={field.name}
                        label={field.label}
                        value={form[field.name] ?? ''}
                        onChange={(value) =>
                          setForm((current) => ({ ...current, [field.name]: value }))
                        }
                        fullWidth
                        margin="normal"
                        required={isRequired}
                        disabled={Boolean(field.readOnly)}
                      />
                    );
                  }
                  if (field.type === 'time') {
                    return (
                      <TextField
                        key={field.name}
                        label={field.label}
                        type="time"
                        value={form[field.name] ?? ''}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            [field.name]: event.target.value,
                          }))
                        }
                        fullWidth
                        margin="normal"
                        required={isRequired}
                        slotProps={{
                          inputLabel: { shrink: true },
                          input: {
                            startAdornment: (
                              <InputAdornment position="start">
                                <FieldIcon fontSize="small" color="action" />
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                    );
                  }
                  if (field.type === 'textarea') {
                    return (
                      <TextField
                        key={field.name}
                        label={field.label}
                        value={form[field.name] ?? ''}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            [field.name]: event.target.value,
                          }))
                        }
                        fullWidth
                        margin="normal"
                        required={isRequired}
                        multiline
                        minRows={4}
                        disabled={Boolean(field.readOnly)}
                        slotProps={{
                          input: {
                            startAdornment: (
                              <InputAdornment
                                position="start"
                                sx={{ alignSelf: 'flex-start', mt: 1.5 }}
                              >
                                <FieldIcon fontSize="small" color="action" />
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                    );
                  }
                  return (
                    <TextField
                      key={field.name}
                      label={field.label}
                      select={isSelect}
                      type={!isSelect && field.type === 'number' ? 'number' : undefined}
                      value={form[field.name] ?? ''}
                      onChange={(event) => {
                        const value = event.target.value;
                        setForm((current) => {
                          const next = { ...current, [field.name]: value };
                          if (
                            moduleId === 'taskAssignments' &&
                            field.name === 'assignee'
                          ) {
                            const role = taskAssignmentRoleByAssignee[value];
                            if (role) {
                              next.role = role;
                            }
                          }
                          if (
                            moduleId === 'opportunities' &&
                            field.name === 'stage' &&
                            value === 'WON'
                          ) {
                            next.close = new Date().toISOString().slice(0, 10);
                          }
                          return next;
                        });
                      }}
                      onBlur={(event) => {
                        const value = event.target.value;
                        setForm((current) => ({ ...current, [field.name]: value }));
                      }}
                      fullWidth
                      margin="normal"
                      required={isRequired}
                      slotProps={{
                        select: isSelect
                          ? {
                              displayEmpty: true,
                              autoWidth: false,
                              MenuProps: {
                                disableAutoFocusItem: true,
                                disablePortal: true,
                              },
                              renderValue: (selected) => {
                                const value = String(selected ?? '');
                                if (!value) {
                                  return selectPlaceholder;
                                }
                                if (field.name === 'role') {
                                  return (
                                    ROLE_LABELS[value as keyof typeof ROLE_LABELS] ??
                                    value.replaceAll('_', ' ')
                                  );
                                }
                                return value.replaceAll('_', ' ');
                              },
                            }
                          : undefined,
                        htmlInput:
                          !isSelect && field.type === 'number'
                            ? { min: 1, step: 1 }
                            : undefined,
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <FieldIcon fontSize="small" color="action" />
                            </InputAdornment>
                          ),
                          endAdornment:
                            moduleId === 'sla' &&
                            !isSelect &&
                            (field.name === 'firstResponse' || field.name === 'resolution') ? (
                              <InputAdornment position="end">Hours</InputAdornment>
                            ) : undefined,
                        },
                      }}
                    >
                      {isSelect ? (
                        <MenuItem value="" disabled>
                          <em>{selectPlaceholder}</em>
                        </MenuItem>
                      ) : null}
                      {isSelect
                        ? [...new Set(options ?? [])].map((option) => (
                            <MenuItem key={option} value={option}>
                              {field.name === 'role'
                                ? (ROLE_LABELS[option as keyof typeof ROLE_LABELS] ??
                                  option.replaceAll('_', ' '))
                                : option.replaceAll('_', ' ')}
                            </MenuItem>
                          ))
                        : null}
                    </TextField>
                  );
                });
              })()
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={closeDialog}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={dialogFields.length === 0 || saving}
            >
              {mode === 'edit'
                ? moduleId === 'myTimesheets'
                  ? form.logout?.trim()
                    ? 'Submit for approval'
                    : 'Save'
                  : 'Update'
                : moduleId === 'myTimesheets'
                  ? form.logout?.trim()
                    ? 'Submit for approval'
                    : 'Save'
                  : 'Save'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Delete record</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Delete{' '}
            <strong>
              {deleteTarget
                ? String(
                    deleteTarget.name ??
                      deleteTarget.title ??
                      deleteTarget.subject ??
                      deleteTarget.id,
                  )
                : ''}
            </strong>
            ?{' '}
            {liveApi ? liveModuleDeleteMessage(liveApi) : 'This only updates the current screen preview.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => void confirmDelete()}
            disabled={saving}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
