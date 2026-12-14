import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useAppDispatch, useAppSelector } from '../hooks/useStore';
import { restoreSession } from '../store/authSlice';

export function ProtectedRoute() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);
  const initialized = useAppSelector((state) => state.auth.initialized);

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(restoreSession());
    }
  }, [dispatch, status]);

  if (!initialized) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (status !== 'authenticated') {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return <Outlet />;
}
