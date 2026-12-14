export function resolveApiBaseUrl(
  production: boolean,
  configuredUrl?: string,
): string {
  if (production) {
    return '/api';
  }
  return configuredUrl ?? 'http://localhost:4000/api';
}

export const API_BASE_URL = resolveApiBaseUrl(
  import.meta.env.PROD,
  import.meta.env.VITE_API_URL,
);
