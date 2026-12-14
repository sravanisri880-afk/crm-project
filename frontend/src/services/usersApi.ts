import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { UserCreateResult, UserListItem, UserListResult, UserStats } from '../types/user';

export async function listUsersRequest(): Promise<UserListResult> {
  const response = await api.get<ApiSuccess<UserListResult>>('/users');
  return response.data.data;
}

export async function listActiveUserOptionsRequest(): Promise<
  Array<{ name: string; role: string }>
> {
  const response = await api.get<
    ApiSuccess<{ users: Array<{ name: string; role: string }> }>
  >('/users/active-options');
  return response.data.data.users;
}

/** Active Sales Manager + Sales Executive names for CRM Owner dropdowns. */
export async function listSalesOwnerOptionsRequest(): Promise<string[]> {
  const response = await api.get<ApiSuccess<{ owners: string[] }>>('/users/sales-owner-options');
  return response.data.data.owners;
}

export async function getUserStatsRequest(): Promise<UserStats> {
  const response = await api.get<ApiSuccess<{ stats: UserStats }>>('/users/statistics');
  return response.data.data.stats;
}

export async function createUserRequest(payload: Record<string, string>): Promise<UserCreateResult> {
  const response = await api.post<ApiSuccess<UserCreateResult>>('/users', payload);
  return response.data.data;
}

export async function updateUserRequest(
  id: string,
  payload: Record<string, string>,
): Promise<UserListItem> {
  const response = await api.put<ApiSuccess<{ user: UserListItem }>>(`/users/${id}`, payload);
  return response.data.data.user;
}

export async function deleteUserRequest(id: string): Promise<void> {
  await api.delete(`/users/${id}`);
}

export function userStatsToCards(stats: UserStats) {
  return [{ label: 'Active users', value: String(stats.activeUsers) }];
}
