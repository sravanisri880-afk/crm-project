import { api } from './api';
import type { ApiSuccess, AuthSuccessPayload, AuthUser } from '../types/auth';

export async function registerRequest(payload: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<AuthUser> {
  const response = await api.post<ApiSuccess<{ user: AuthUser }>>('/auth/register', payload);
  return response.data.data.user;
}

export async function loginRequest(payload: {
  email: string;
  password: string;
}): Promise<AuthSuccessPayload> {
  const response = await api.post<ApiSuccess<AuthSuccessPayload>>('/auth/login', payload);
  return response.data.data;
}

export async function refreshRequest(): Promise<AuthSuccessPayload> {
  const response = await api.post<ApiSuccess<AuthSuccessPayload>>('/auth/refresh');
  return response.data.data;
}

export async function logoutRequest(): Promise<void> {
  await api.post('/auth/logout');
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const response = await api.get<ApiSuccess<{ user: AuthUser }>>('/auth/me');
  return response.data.data.user;
}

export async function forgotPasswordRequest(email: string): Promise<string> {
  const response = await api.post<ApiSuccess<undefined> & { message: string }>(
    '/auth/forgot-password',
    { email },
  );
  return response.data.message;
}

export async function resetPasswordRequest(token: string, password: string): Promise<string> {
  const response = await api.post<{ success: true; message: string }>('/auth/reset-password', {
    token,
    password,
  });
  return response.data.message;
}

export async function changePasswordRequest(
  currentPassword: string,
  newPassword: string,
): Promise<string> {
  const response = await api.put<{ success: true; message: string }>('/auth/change-password', {
    currentPassword,
    newPassword,
  });
  return response.data.message;
}
