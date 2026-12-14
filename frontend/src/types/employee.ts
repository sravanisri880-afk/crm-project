export interface EmployeeListItem {
  id: string;
  _id: string;
  employeeCode: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  role: string;
  roleName: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeStats {
  totalEmployees: number;
  engineering: number;
  active: number;
}

export interface EmployeeListResult {
  employees: EmployeeListItem[];
  total: number;
  page: number;
  limit: number;
  stats: EmployeeStats;
}

export interface EmployeeCreateResult {
  employee: EmployeeListItem;
  emailSent: boolean;
  temporaryPassword?: string;
}
