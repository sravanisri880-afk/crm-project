import { describe, expect, it } from 'vitest';
import { API_BASE_URL } from './env';

describe('API_BASE_URL', () => {
  it('uses the backend API port by default', () => {
    expect(API_BASE_URL).toBe('http://localhost:4000/api');
  });
});
