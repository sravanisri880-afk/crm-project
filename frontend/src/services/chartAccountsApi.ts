import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { ChartAccountListResult } from '../types/chartAccount';

export async function listChartAccountsRequest(): Promise<ChartAccountListResult> {
  const response = await api.get<ApiSuccess<ChartAccountListResult>>(
    '/chart-of-accounts',
  );
  return response.data.data;
}
