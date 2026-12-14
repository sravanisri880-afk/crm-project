import { listAssetsRequest } from '../services/assetsApi';
import { listCustomersRequest } from '../services/customersApi';
import { listDepartmentsRequest } from '../services/departmentsApi';
import { listEmployeesRequest } from '../services/employeesApi';
import {
  listProjectManagerOptionsRequest,
  listProjectsRequest,
} from '../services/projectsApi';
import { listVendorsRequest } from '../services/vendorsApi';
import { listTasksRequest } from '../services/tasksApi';
import { listTaskAssignmentAssigneeOptionsRequest } from '../services/taskAssignmentsApi';
import { listLeadCustomerOptionsRequest } from '../services/leadsApi';
import { listMyTimesheetProjectOptionsRequest } from '../services/myTimesheetsApi';
import { listTicketAssignmentEmployeeOptionsRequest } from '../services/ticketAssignmentsApi';
import {
  listTicketEmployeeOptionsRequest,
  listTicketsRequest,
  listTicketProjectOptionsRequest,
} from '../services/ticketsApi';
import {
  listSlaProjectOptionsRequest,
  listSlaTicketOptionsRequest,
} from '../services/slaApi';
import {
  listActiveUserOptionsRequest,
  listSalesOwnerOptionsRequest,
} from '../services/usersApi';
import type { FieldDef } from '../data/moduleRegistry';
import {
  MOCK_ASSETS,
  MOCK_CUSTOMERS,
  MOCK_DEPARTMENTS,
  MOCK_EMPLOYEES,
  MOCK_PROJECTS,
  MOCK_VENDORS,
  MOCK_TASKS,
  MOCK_TICKETS,
  MOCK_USERS,
} from '../data/mockData';

export type ReferenceKey =
  | 'customers'
  | 'projects'
  | 'employees'
  | 'users'
  | 'tasks'
  | 'tickets'
  | 'assets'
  | 'vendors'
  | 'departments';

/** CRM sales modules whose Owner dropdown is limited to sales roles. */
const SALES_OWNER_MODULES = new Set([
  'leads',
  'customers',
  'opportunities',
  'followUps',
  'quotations',
]);

/** Form field name → shared reference list key. */
export const FIELD_REFERENCE_MAP: Record<string, ReferenceKey> = {
  customer: 'customers',
  project: 'projects',
  employee: 'employees',
  assignedTo: 'employees',
  manager: 'users',
  assignee: 'users',
  agent: 'users',
  owner: 'users',
  head: 'users',
  submittedBy: 'users',
  ticket: 'tickets',
  asset: 'assets',
  vendor: 'vendors',
  department: 'departments',
};

const MOCK_BY_KEY: Record<ReferenceKey, string[]> = {
  customers: MOCK_CUSTOMERS.map((row) => String(row.name)),
  projects: MOCK_PROJECTS.map((row) => String(row.name)),
  employees: MOCK_EMPLOYEES.map((row) => String(row.name)),
  users: MOCK_USERS.map((row) => String(row.name)),
  tasks: MOCK_TASKS.map((row) => String(row.title)),
  tickets: MOCK_TICKETS.map((row) => String(row.subject)),
  assets: MOCK_ASSETS.map((row) => String(row.name)),
  vendors: MOCK_VENDORS.map((row) => String(row.name)),
  departments: MOCK_DEPARTMENTS.map((row) => String(row.name)),
};

export function referenceKeysForModule(definition: {
  fields: Array<{ name: string }>;
  columns: Array<{ key: string }>;
}): ReferenceKey[] {
  const keys = new Set<ReferenceKey>();
  for (const field of definition.fields) {
    const key = FIELD_REFERENCE_MAP[field.name];
    if (key) {
      keys.add(key);
    }
  }
  for (const column of definition.columns) {
    const key = FIELD_REFERENCE_MAP[column.key];
    if (key) {
      keys.add(key);
    }
  }
  return [...keys];
}

export function mockReferenceOptions(keys: ReferenceKey[]): Partial<Record<ReferenceKey, string[]>> {
  const options: Partial<Record<ReferenceKey, string[]>> = {};
  for (const key of keys) {
    options[key] = [...MOCK_BY_KEY[key]];
  }
  return options;
}

function uniqueNames(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter((value) => value.length > 0))];
}

async function fetchReferenceKey(key: ReferenceKey, moduleId?: string): Promise<string[]> {
  switch (key) {
    case 'customers': {
      if (moduleId === 'leads') {
        return uniqueNames(await listLeadCustomerOptionsRequest());
      }
      const result = await listCustomersRequest();
      return uniqueNames(result.customers.map((row) => row.name));
    }
    case 'projects': {
      if (moduleId === 'myTimesheets') {
        return uniqueNames(await listMyTimesheetProjectOptionsRequest());
      }
      if (moduleId === 'tickets') {
        return uniqueNames(await listTicketProjectOptionsRequest());
      }
      if (moduleId === 'sla') {
        return uniqueNames(await listSlaProjectOptionsRequest());
      }
      const result = await listProjectsRequest();
      return uniqueNames(result.projects.map((row) => row.name));
    }
    case 'employees': {
      if (moduleId === 'tickets') {
        return uniqueNames(await listTicketEmployeeOptionsRequest());
      }
      if (moduleId === 'ticketAssignments') {
        return uniqueNames(await listTicketAssignmentEmployeeOptionsRequest());
      }
      const result = await listEmployeesRequest();
      return uniqueNames(result.employees.map((row) => row.name));
    }
    case 'users': {
      if (moduleId === 'projects') {
        const managers = await listProjectManagerOptionsRequest();
        return uniqueNames(managers.map((manager) => manager.name));
      }
      if (moduleId === 'taskAssignments') {
        const assignees = await listTaskAssignmentAssigneeOptionsRequest();
        return uniqueNames(assignees.map((assignee) => assignee.name));
      }
      if (moduleId && SALES_OWNER_MODULES.has(moduleId)) {
        return uniqueNames(await listSalesOwnerOptionsRequest());
      }
      const users = await listActiveUserOptionsRequest();
      return uniqueNames(users.map((user) => user.name));
    }
    case 'tasks': {
      const result = await listTasksRequest();
      return uniqueNames(result.tasks.map((row) => row.title));
    }
    case 'tickets': {
      if (moduleId === 'sla') {
        return uniqueNames(await listSlaTicketOptionsRequest());
      }
      const result = await listTicketsRequest();
      return uniqueNames(result.tickets.map((row) => row.subject));
    }
    case 'assets': {
      const result = await listAssetsRequest();
      return uniqueNames(result.assets.map((row) => row.name));
    }
    case 'vendors': {
      const result = await listVendorsRequest();
      return uniqueNames(result.vendors.map((row) => row.name));
    }
    case 'departments': {
      const result = await listDepartmentsRequest();
      return uniqueNames(result.departments.map((row) => row.name));
    }
    default:
      return [];
  }
}

export async function fetchReferenceOptions(
  keys: ReferenceKey[],
  moduleId?: string,
): Promise<Partial<Record<ReferenceKey, string[]>>> {
  const uniqueKeys = [...new Set(keys)];
  const pairs = await Promise.all(
    uniqueKeys.map(async (key) => [key, await fetchReferenceKey(key, moduleId)] as const),
  );
  return Object.fromEntries(pairs);
}

/** Ensure dropdown keys for modules that always need certain reference lists. */
export function referenceKeysWithModuleOverrides(
  keys: ReferenceKey[],
  moduleId: string,
): ReferenceKey[] {
  const merged = new Set(keys);
  if (moduleId === 'leads') {
    merged.add('customers');
  }
  if (moduleId === 'ticketAssignments') {
    merged.delete('employees');
    merged.delete('tickets');
  }
  if (SALES_OWNER_MODULES.has(moduleId)) {
    merged.add('users');
  }
  if (
    moduleId === 'myTasks' ||
    moduleId === 'tickets' ||
    moduleId === 'myTimesheets' ||
    moduleId === 'sla'
  ) {
    merged.delete('projects');
  }
  if (moduleId === 'sla') {
    merged.delete('tickets');
  }
  if (moduleId === 'tickets') {
    merged.add('employees');
  }
  return [...merged];
}

export function applyReferenceDropdowns(
  fields: FieldDef[],
  referenceOptions: Partial<Record<ReferenceKey, string[]>>,
  form: Record<string, string>,
  moduleId?: string,
): FieldDef[] {
  return fields.map((field) => {
    let referenceKey = FIELD_REFERENCE_MAP[field.name];
    // SLA policy name is a ticket picker.
    if (moduleId === 'sla' && field.name === 'name') {
      referenceKey = 'tickets';
    }
    if (!referenceKey) {
      return field;
    }

    const source = referenceOptions[referenceKey] ?? [];
    const options = [...source];
    const current = String(form[field.name] ?? '').trim();
    if (current && !options.includes(current)) {
      options.unshift(current);
    }

    return { ...field, type: 'select' as const, options };
  });
}

export function applyManualEntryForCreate(
  fields: FieldDef[],
  moduleId: string,
  mode: 'create' | 'edit' = 'create',
): FieldDef[] {
  const manualFields: Record<string, string[]> = {
    leads: ['customer'],
    projects: ['customer'],
    tasks: ['project'],
    taskAssignments: ['task'],
    ticketAssignments: ['ticket', 'employee'],
    milestones: ['project'],
    myTasks: ['project'],
    myLeave: ['type'],
    myTimesheets: ['project'],
    tickets: ['project'],
    sla: ['name', 'project', 'priority'],
  };
  const fieldNames = (manualFields[moduleId] ?? []).filter(
    (fieldName) =>
      !(
        mode === 'edit' &&
        (moduleId === 'leads' || moduleId === 'projects') &&
        fieldName === 'customer'
      ),
  );

  return fields.map((field) =>
    fieldNames.includes(field.name) ? { ...field, type: 'text', options: undefined } : field,
  );
}

export function selectPlaceholderForField(fieldName: string, label: string): string {
  const placeholders: Record<string, string> = {
    customer: 'Select customer',
    project: 'Select project',
    name: 'Select ticket',
    employee: 'Select employee',
    assignedTo: 'Select employee',
    manager: 'Select manager',
    assignee: 'Select assignee',
    agent: 'Select agent',
    owner: 'Select owner',
    head: 'Select head',
    submittedBy: 'Select user',
    task: 'Select task',
    ticket: 'Select ticket',
    asset: 'Select asset',
    vendor: 'Select vendor',
    department: 'Select department',
  };
  if (fieldName === 'login') {
    return 'Login';
  }
  if (fieldName === 'logout') {
    return 'Logout';
  }
  return placeholders[fieldName] ?? `Select ${label.toLowerCase()}`;
}
