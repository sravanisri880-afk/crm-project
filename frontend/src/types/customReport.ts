export const CUSTOM_REPORT_MODULES = [
  'leads',
  'opportunities',
  'projects',
  'tickets',
  'invoices',
  'employees',
] as const;

export type CustomReportModule = (typeof CUSTOM_REPORT_MODULES)[number];

export interface CustomReportRow {
  id: string;
  [key: string]: string | number | boolean | null;
}

export interface CustomReportPreviewResult {
  module: string;
  rows: CustomReportRow[];
  total: number;
  page: number;
  limit: number;
}

export interface CustomReportPreviewParams {
  module: CustomReportModule;
  contains?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
