import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState, type FormEvent } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useAppDispatch, useAppSelector } from '../hooks/useStore';
import { clearAuthFeedback, forgotPassword } from '../store/authSlice';
import { isValidEmail } from '../utils/validation';

export function ForgotPasswordPage() {
  const dispatch = useAppDispatch();
  const { error, info } = useAppSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    dispatch(clearAuthFeedback());
    if (!email.trim() || !isValidEmail(email)) {
      setEmailError('Enter a valid email address');
      return;
    }
    setEmailError(null);
    setSubmitting(true);
    await dispatch(forgotPassword(email.trim()));
    setSubmitting(false);
  }

  return (
    <Box component="form" onSubmit={(event) => void handleSubmit(event)}>
      <Typography variant="h4" component="h1" gutterBottom>
        Forgot password
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Enter your work email. If an account exists, we will send a password reset link.
      </Typography>
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      {info ? (
        <Alert severity="success" sx={{ mb: 2 }}>
          {info}
        </Alert>
      ) : null}
      <TextField
        label="Email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={Boolean(emailError)}
        helperText={emailError}
        fullWidth
        margin="normal"
      />
      <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }} disabled={submitting}>
        {submitting ? 'Sending…' : 'Send reset instructions'}
      </Button>
      <Button component={RouterLink} to={ROUTES.LOGIN} fullWidth sx={{ mt: 1 }}>
        Back to login
      </Button>
    </Box>
  );
}
