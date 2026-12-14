import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PasswordField } from '../components/common/PasswordField';
import { ROUTES } from '../constants/routes';
import { ROLE_LABELS } from '../constants/roles';
import { useCurrentRole } from '../hooks/useCurrentRole';
import { useAppDispatch, useAppSelector } from '../hooks/useStore';
import { changePassword, clearAuthFeedback, loadCurrentUser } from '../store/authSlice';
import { isDemoSession, isTwoFactorEnabled, setTwoFactorEnabled } from '../utils/sessionPrefs';

export function ProfilePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, error, info } = useAppSelector((state) => state.auth);
  const role = useCurrentRole();
  const demo = isDemoSession();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [twoFactor, setTwoFactor] = useState(isTwoFactorEnabled());

  useEffect(() => {
    dispatch(clearAuthFeedback());
    void dispatch(loadCurrentUser());
  }, [dispatch]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (demo) {
      setFormError('Sign in with a registered account to change your password.');
      return;
    }
    if (!currentPassword.trim()) {
      setFormError('Current password is required.');
      return;
    }
    if (newPassword.length < 8) {
      setFormError('New password must be at least 8 characters.');
      return;
    }
    if (currentPassword === newPassword) {
      setFormError('New password must be different from the current password.');
      return;
    }
    setFormError(null);
    setSubmitting(true);
    const result = await dispatch(changePassword({ currentPassword, newPassword }));
    setSubmitting(false);
    if (changePassword.fulfilled.match(result)) {
      setCurrentPassword('');
      setNewPassword('');
      void navigate(ROUTES.LOGIN, { replace: true });
    }
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Profile
      </Typography>
      {user ? (
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {user.firstName} {user.lastName} · {user.email}{' '}
          <Chip size="small" label={ROLE_LABELS[role]} sx={{ ml: 1 }} />
          <Chip
            size="small"
            color={user.emailVerified === false ? 'warning' : 'success'}
            variant="outlined"
            label={user.emailVerified === false ? 'Email unverified' : 'Email verified'}
            sx={{ ml: 1 }}
          />
        </Typography>
      ) : null}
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
      <Box component="form" onSubmit={(event) => void handleSubmit(event)} sx={{ maxWidth: 420 }}>
        <Typography variant="h6" sx={{ mt: 2 }}>
          Change password
        </Typography>
        {demo ? (
          <Alert severity="info" sx={{ mt: 2 }}>
            Password changes apply to registered accounts only. Sign out of preview and sign in with
            your email and password.
          </Alert>
        ) : null}
        <PasswordField
          label="Current password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          fullWidth
          margin="normal"
          autoComplete="current-password"
          required
          disabled={demo || submitting}
        />
        <PasswordField
          label="New password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          fullWidth
          margin="normal"
          autoComplete="new-password"
          required
          disabled={demo || submitting}
        />
        <Button
          type="submit"
          variant="contained"
          sx={{ mt: 2 }}
          disabled={demo || submitting}
        >
          {submitting ? 'Saving…' : 'Update password'}
        </Button>
      </Box>
      <Paper variant="outlined" sx={{ p: 3, mt: 4, maxWidth: 420 }}>
        <Typography variant="h6">Two-factor authentication</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Require an authenticator code after your password.
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={twoFactor}
              onChange={(event) => {
                setTwoFactor(event.target.checked);
                setTwoFactorEnabled(event.target.checked);
              }}
            />
          }
          label={twoFactor ? 'Enabled' : 'Disabled'}
        />
      </Paper>
    </Box>
  );
}
