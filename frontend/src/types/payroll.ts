export interface PayrollListItem {
  id: string;
  _id: string;
  code: string;
  period: string;
  employees: number;
  gross: string;
  grossValue: number;
  net: string;
  netValue: number;
  status: string;
  runAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayrollStats {
  month: string;
  currentMonthNet: number;
  currentMonthNetLabel: string;
}

export interface PayrollListResult {
  payrollRuns: PayrollListItem[];
  total: number;
  page: number;
  limit: number;
  stats: PayrollStats;
}
