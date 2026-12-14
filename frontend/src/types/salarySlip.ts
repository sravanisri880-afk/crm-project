export interface SalarySlipListItem {
  id: string;
  _id: string;
  code: string;
  employee: string;
  employeeId: string;
  employeeCode: string;
  period: string;
  payrollRunId: string;
  payrollRunCode: string;
  net: string;
  netValue: number;
  gross: string;
  grossValue: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface SalarySlipStats {
  generated: number;
}

export interface SalarySlipListResult {
  salarySlips: SalarySlipListItem[];
  total: number;
  page: number;
  limit: number;
  stats: SalarySlipStats;
}
