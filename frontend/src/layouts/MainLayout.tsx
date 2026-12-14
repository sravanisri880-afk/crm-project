import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AppRole, canAccessGroup, type NavGroupId } from '../constants/roles';
import { findNavGroupByPath } from '../constants/navigation';
import { ROUTES } from '../constants/routes';
import { useCurrentRole } from '../hooks/useCurrentRole';
import { homePathForRole } from '../utils/sessionPrefs';
import { AppHeader } from '../components/layout/AppHeader';
import { AppSidebar } from '../components/layout/AppSidebar';

const DRAWER_WIDTH = 272;

export function MainLayout() {
  const role = useCurrentRole();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (role === AppRole.CLIENT) {
    return <Navigate to={ROUTES.PORTAL} replace />;
  }

  const globallyHiddenRoutes = new Set([
    ROUTES.PM_GANTT,
    ROUTES.DOC_POLICIES,
    ROUTES.DOC_STORAGE,
    ROUTES.HD_SLA,
    ROUTES.HD_KNOWLEDGE,
  ]);
  const employeeHiddenRoutes =
    role === AppRole.EMPLOYEE
      ? new Set([ROUTES.DOC_CONTRACTS, ROUTES.DOC_OFFERS])
      : new Set<string>();

  const matchesRoute = (route: string) =>
    location.pathname === route || location.pathname.startsWith(`${route}/`);

  if (
    [...globallyHiddenRoutes].some(matchesRoute) ||
    [...employeeHiddenRoutes].some(matchesRoute)
  ) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  const group = findNavGroupByPath(location.pathname);
  if (group && !canAccessGroup(role, group.id as NavGroupId)) {
    return <Navigate to={homePathForRole(role)} replace />;
  }

  const drawer = <AppSidebar role={role} onNavigate={() => setMobileOpen(false)} />;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            bgcolor: '#0b1f33',
            color: '#e8eef5',
            '& .MuiListItemButton-root.Mui-selected': {
              bgcolor: 'rgba(255,255,255,0.12)',
            },
          },
        }}
      >
        {drawer}
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            bgcolor: '#0b1f33',
            color: '#e8eef5',
            borderRight: '1px solid rgba(255,255,255,0.08)',
            '& .MuiListItemButton-root.Mui-selected': {
              bgcolor: 'rgba(255,255,255,0.12)',
            },
          },
        }}
        open
      >
        {drawer}
      </Drawer>
      <Box
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <AppHeader onMenuClick={() => setMobileOpen(true)} />
        <Box component="main" sx={{ p: { xs: 2, md: 3 }, flexGrow: 1 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
