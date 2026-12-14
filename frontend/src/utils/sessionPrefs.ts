import { AppRole, type AppRoleName } from '../constants/roles';
import { ROUTES } from '../constants/routes';

export const TWO_FACTOR_KEY = 'crm.twoFactorEnabled';
export const DEMO_SESSION_KEY = 'crm.demoSession';

export function isTwoFactorEnabled(): boolean {
  return typeof window !== 'undefined' && window.localStorage.getItem(TWO_FACTOR_KEY) === 'true';
}

export function setTwoFactorEnabled(enabled: boolean) {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(TWO_FACTOR_KEY, enabled ? 'true' : 'false');
}

export function homePathForRole(role: AppRoleName): string {
  return role === AppRole.CLIENT ? ROUTES.PORTAL : ROUTES.DASHBOARD;
}

export function isDemoSession(): boolean {
  return typeof window !== 'undefined' && window.localStorage.getItem(DEMO_SESSION_KEY) === 'true';
}

export function setDemoSession(enabled: boolean) {
  if (typeof window === 'undefined') {
    return;
  }
  if (enabled) {
    window.localStorage.setItem(DEMO_SESSION_KEY, 'true');
  } else {
    window.localStorage.removeItem(DEMO_SESSION_KEY);
  }
}
