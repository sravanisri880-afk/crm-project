import { describe, expect, it } from 'vitest';
import { API_BASE_URL, resolveApiBaseUrl } from './env';

describe('API_BASE_URL', () => {
  it('uses the backend API port by default', () => {
    expect(API_BASE_URL).toBe('http://localhost:4000/api');
  });

  it('uses a same-origin API proxy in production', () => {
    expect(resolveApiBaseUrl(true, 'https://backend.example/api')).toBe('/api');
  });
});
