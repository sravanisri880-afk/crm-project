/** Company roster used across HR, admin users, and related sample screens. */

export interface CompanyEmployee {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  designation: string;
  phone: string;
  email: string;
  department: string;
  role: string;
  roleLabel: string;
  status: 'ACTIVE';
}

/**
 * Role mapping by designation:
 * CEO → SUPER_ADMIN
 * Team Lead → PROJECT_MANAGER
 * HR Executive → HR_MANAGER
 * Business Development Executive → SALES_EXECUTIVE
 * SOC Analyst → SUPPORT_AGENT
 * Developers / engineers → EMPLOYEE
 */
export const COMPANY_EMPLOYEES: CompanyEmployee[] = [
  {
    id: 'EMP-001',
    name: 'Pathalavath Chender',
    firstName: 'Pathalavath',
    lastName: 'Chender',
    designation: 'CEO',
    phone: '9949272101',
    email: 'chender@company.com',
    department: 'Leadership',
    role: 'SUPER_ADMIN',
    roleLabel: 'CEO / Super Admin',
    status: 'ACTIVE',
  },
  {
    id: 'EMP-002',
    name: 'Kareti Sravani',
    firstName: 'Kareti',
    lastName: 'Sravani',
    designation: 'Team Lead',
    phone: '8897609387',
    email: 'sravani.kareti@company.com',
    department: 'Engineering',
    role: 'PROJECT_MANAGER',
    roleLabel: 'Project Manager',
    status: 'ACTIVE',
  },
  {
    id: 'EMP-003',
    name: 'Alluru Kaveri',
    firstName: 'Alluru',
    lastName: 'Kaveri',
    designation: 'HR Executive',
    phone: '9346648106',
    email: 'kaveri.alluru@company.com',
    department: 'HR',
    role: 'HR_MANAGER',
    roleLabel: 'HR Manager',
    status: 'ACTIVE',
  },
  {
    id: 'EMP-004',
    name: 'Pooja Reddy',
    firstName: 'Pooja',
    lastName: 'Reddy',
    designation: 'Business Development Executive',
    phone: '8790708553',
    email: 'pooja.reddy@company.com',
    department: 'Sales',
    role: 'SALES_EXECUTIVE',
    roleLabel: 'Sales Executive',
    status: 'ACTIVE',
  },
  {
    id: 'EMP-005',
    name: 'Saisri Siriveri',
    firstName: 'Saisri',
    lastName: 'Siriveri',
    designation: 'SOC Analyst',
    phone: '9014016634',
    email: 'saisri.siriveri@company.com',
    department: 'Security',
    role: 'SUPPORT_AGENT',
    roleLabel: 'Support Agent',
    status: 'ACTIVE',
  },
  {
    id: 'EMP-006',
    name: 'Shriya Gunda',
    firstName: 'Shriya',
    lastName: 'Gunda',
    designation: 'Java Developer',
    phone: '9182063774',
    email: 'shriya.gunda@company.com',
    department: 'Engineering',
    role: 'EMPLOYEE',
    roleLabel: 'Employee',
    status: 'ACTIVE',
  },
  {
    id: 'EMP-007',
    name: 'Sailaja Mende',
    firstName: 'Sailaja',
    lastName: 'Mende',
    designation: 'Backend Developer',
    phone: '9398850054',
    email: 'sailaja.mende@company.com',
    department: 'Engineering',
    role: 'EMPLOYEE',
    roleLabel: 'Employee',
    status: 'ACTIVE',
  },
  {
    id: 'EMP-008',
    name: 'Indurthi Venkata Subbarao',
    firstName: 'Indurthi',
    lastName: 'Venkata Subbarao',
    designation: 'Frontend Developer',
    phone: '9182842413',
    email: 'subbarao.indurthi@company.com',
    department: 'Engineering',
    role: 'EMPLOYEE',
    roleLabel: 'Employee',
    status: 'ACTIVE',
  },
  {
    id: 'EMP-009',
    name: 'Pathi Sowmya',
    firstName: 'Pathi',
    lastName: 'Sowmya',
    designation: 'Associate Software Engineer',
    phone: '8247329269',
    email: 'sowmya.pathi@company.com',
    department: 'Engineering',
    role: 'EMPLOYEE',
    roleLabel: 'Employee',
    status: 'ACTIVE',
  },
  {
    id: 'EMP-010',
    name: 'Yeredla Harish Reddy',
    firstName: 'Yeredla',
    lastName: 'Harish Reddy',
    designation: 'Software Engineer',
    phone: '9391541241',
    email: 'harish.yeredla@company.com',
    department: 'Engineering',
    role: 'EMPLOYEE',
    roleLabel: 'Employee',
    status: 'ACTIVE',
  },
];

export const CEO = COMPANY_EMPLOYEES[0];
export const TEAM_LEAD = COMPANY_EMPLOYEES[1];
export const HR_EXEC = COMPANY_EMPLOYEES[2];
export const BDE = COMPANY_EMPLOYEES[3];
export const SOC_ANALYST = COMPANY_EMPLOYEES[4];
