import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '../constants/env';
import { tokenStore } from '../store/tokenStore';
import { isDemoSession } from '../utils/sessionPrefs';

interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let onAuthFailure: (() => void) | undefined;
let refreshRequest: Promise<string> | null = null;

export function setAuthFailureHandler(handler: () => void): void {
  onAuthFailure = handler;
}

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableRequest | undefined;
    const status = error.response?.status;
    const url = original?.url ?? '';
    const skipRefresh =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/forgot-password') ||
      url.includes('/auth/reset-password');

    if (status !== 401 || !original || original._retry || skipRefresh) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      refreshRequest ??= axios
        .post<{ success: true; data: { accessToken: string } }>(
          `${API_BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true },
        )
        .then((response) => {
          const token = response.data.data.accessToken;
          tokenStore.set(token);
          return token;
        })
        .finally(() => {
          refreshRequest = null;
        });

      const token = await refreshRequest;
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch (refreshError) {
      tokenStore.set(null);
      if (!isDemoSession()) {
        onAuthFailure?.();
      }
      return Promise.reject(refreshError);
    }
  },
);
