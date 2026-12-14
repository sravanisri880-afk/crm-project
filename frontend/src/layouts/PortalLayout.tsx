import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Link as RouterLink, Navigate, Outlet } from 'react-router-dom';
import { AppHeader } from '../components/layout/AppHeader';
import { iconForPath } from '../constants/moduleIcons';
import { PORTAL_NAV } from '../constants/navigation';
import { AppRole } from '../constants/roles';
import { useCurrentRole } from '../hooks/useCurrentRole';
import { useAppDispatch } from '../hooks/useStore';
import { logoutUser } from '../store/authSlice';
import { homePathForRole } from '../utils/sessionPrefs';

export function PortalLayout() {
  const role = useCurrentRole();
  const dispatch = useAppDispatch();

  if (role !== AppRole.CLIENT && role !== AppRole.ADMIN && role !== AppRole.SUPER_ADMIN) {
    return <Navigate to={homePathForRole(role)} replace />;
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppHeader title="Client portal" />
      <AppBar position="static" color="primary" elevation={0}>
        <Toolbar sx={{ gap: 1, flexWrap: 'wrap' }}>
          <Typography variant="subtitle1" sx={{ mr: 2 }}>
            Client workspace
          </Typography>
          {PORTAL_NAV.map((item) => {
            const Icon = iconForPath(item.path);
            return (
              <Button
                key={item.path}
                color="inherit"
                component={RouterLink}
                to={item.path}
                startIcon={<Icon fontSize="small" />}
              >
                {item.label}
              </Button>
            );
          })}
          <Box sx={{ flexGrow: 1 }} />
          <Button
            color="inherit"
            onClick={() => {
              void dispatch(logoutUser());
            }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Container sx={{ py: 4 }} maxWidth="lg">
        <Outlet />
      </Container>
    </Box>
  );
}
