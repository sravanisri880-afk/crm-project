import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { CustomerListItem, CustomerListResult, CustomerStats } from '../types/customer';

export async function listCustomersRequest(): Promise<CustomerListResult> {
  const response = await api.get<ApiSuccess<CustomerListResult>>('/customers');
  return response.data.data;
}

export async function getCustomerStatsRequest(): Promise<CustomerStats> {
  const response = await api.get<ApiSuccess<{ stats: CustomerStats }>>('/customers/statistics');
  return response.data.data.stats;
}

export async function createCustomerRequest(
  payload: Record<string, string>,
): Promise<CustomerListItem> {
  const response = await api.post<ApiSuccess<{ customer: CustomerListItem }>>('/customers', payload);
  return response.data.data.customer;
}

export async function updateCustomerRequest(
  id: string,
  payload: Record<string, string>,
): Promise<CustomerListItem> {
  const response = await api.put<ApiSuccess<{ customer: CustomerListItem }>>(
    `/customers/${id}`,
    payload,
  );
  return response.data.data.customer;
}

export async function deleteCustomerRequest(id: string): Promise<void> {
  await api.delete(`/customers/${id}`);
}

export function customerStatsToCards(stats: CustomerStats) {
  return [
    { label: 'Active accounts', value: String(stats.activeAccounts) },
    { label: 'ARR', value: stats.arrLabel },
  ];
}
