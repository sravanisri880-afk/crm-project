import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useMemo, useState, type FormEvent } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { PasswordField } from '../components/common/PasswordField';
import { ROUTES } from '../constants/routes';
import { useAppDispatch, useAppSelector } from '../hooks/useStore';
import { resetPassword } from '../store/authSlice';

export function ResetPasswordPage() {
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get('token') ?? '', [searchParams]);
  const { error, info } = useAppSelector((state) => state.auth);
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) {
      setFormError('A reset token is required.');
      return;
    }
    if (password.length < 8) {
      setFormError('Password must be at least 8 characters.');
      return;
    }
    setFormError(null);
    setSubmitting(true);
    await dispatch(resetPassword({ token, password }));
    setSubmitting(false);
  }

  return (
    <Box component="form" onSubmit={(event) => void handleSubmit(event)}>
      <Typography variant="h4" component="h1" gutterBottom>
        Reset password
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Choose a new password for your Quantun Digital Labs Pvt Ltd account.
      </Typography>
      {(formError || error) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError ?? error}
        </Alert>
      )}
      {info ? (
        <Alert severity="success" sx={{ mb: 2 }}>
          {info}
        </Alert>
      ) : null}
      <PasswordField
        label="New password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        fullWidth
        margin="normal"
        autoComplete="new-password"
      />
      <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }} disabled={submitting}>
        {submitting ? 'Resetting…' : 'Reset password'}
      </Button>
      <Button component={RouterLink} to={ROUTES.LOGIN} fullWidth sx={{ mt: 1 }}>
        Back to login
      </Button>
    </Box>
  );
}
