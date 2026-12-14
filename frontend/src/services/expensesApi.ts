import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { ExpenseListItem, ExpenseListResult, ExpenseStats } from '../types/expense';

/** Build create/update body — matches backend Zod fields (`/api/expenses`). */
function expensePayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.category !== undefined && form.category.trim() !== '') {
    payload.category = form.category.trim();
  }
  if (form.submittedBy !== undefined && form.submittedBy.trim() !== '') {
    payload.submittedBy = form.submittedBy.trim();
  }
  if (form.amount !== undefined && form.amount.trim() !== '') {
    payload.amount = form.amount.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listExpensesRequest(): Promise<ExpenseListResult> {
  const response = await api.get<ApiSuccess<ExpenseListResult>>('/expenses');
  return response.data.data;
}

export async function getExpenseStatsRequest(): Promise<ExpenseStats> {
  const response = await api.get<ApiSuccess<{ stats: ExpenseStats }>>('/expenses/statistics');
  return response.data.data.stats;
}

export async function createExpenseRequest(
  payload: Record<string, string>,
): Promise<ExpenseListItem> {
  const response = await api.post<ApiSuccess<{ expense: ExpenseListItem }>>(
    '/expenses',
    expensePayload(payload),
  );
  return response.data.data.expense;
}

export async function updateExpenseRequest(
  id: string,
  payload: Record<string, string>,
): Promise<ExpenseListItem> {
  const response = await api.put<ApiSuccess<{ expense: ExpenseListItem }>>(
    `/expenses/${id}`,
    expensePayload(payload),
  );
  return response.data.data.expense;
}

export async function deleteExpenseRequest(id: string): Promise<void> {
  await api.delete(`/expenses/${id}`);
}

export function expenseStatsToCards(stats: ExpenseStats) {
  return [{ label: 'Pending', value: stats.pendingLabel }];
}
