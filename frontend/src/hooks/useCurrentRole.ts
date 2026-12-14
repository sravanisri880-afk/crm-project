import { normalizeRole, type AppRoleName } from '../constants/roles';
import { useAppSelector } from './useStore';

export function useCurrentRole(): AppRoleName {
  const userRole = useAppSelector((state) => state.auth.user?.role);
  return normalizeRole(userRole);
}
