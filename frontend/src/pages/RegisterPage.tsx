import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useEffect, useState, type FormEvent } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { PasswordField } from '../components/common/PasswordField';
import { ROUTES } from '../constants/routes';
import { useAppDispatch, useAppSelector } from '../hooks/useStore';
import { clearAuthFeedback, registerUser } from '../store/authSlice';
import { isValidEmail } from '../utils/validation';

export function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error, info } = useAppSelector((state) => state.auth);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      dispatch(clearAuthFeedback());
    };
  }, [dispatch]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!firstName.trim() || !lastName.trim()) {
      setFormError('First and last name are required');
      return;
    }
    if (!isValidEmail(email)) {
      setFormError('Enter a valid email address');
      return;
    }
    if (!phone.trim()) {
      setFormError('Phone number is required');
      return;
    }
    if (password.length < 8) {
      setFormError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }

    const result = await dispatch(
      registerUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      }),
    );
    if (registerUser.fulfilled.match(result)) {
      void navigate(ROUTES.LOGIN, { replace: true });
    }
  }

  const loading = status === 'loading';

  return (
    <Box component="form" onSubmit={(event) => void handleSubmit(event)}>
      <Typography variant="h4" component="h1" gutterBottom>
        Create account
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Register with your work details to get started.
      </Typography>
      {formError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError}
        </Alert>
      ) : null}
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
        label="First name"
        value={firstName}
        onChange={(event) => setFirstName(event.target.value)}
        fullWidth
        margin="normal"
        autoComplete="given-name"
      />
      <TextField
        label="Last name"
        value={lastName}
        onChange={(event) => setLastName(event.target.value)}
        fullWidth
        margin="normal"
        autoComplete="family-name"
      />
      <TextField
        label="Work email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        fullWidth
        margin="normal"
        autoComplete="email"
      />
      <TextField
        label="Phone number"
        type="tel"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        fullWidth
        margin="normal"
        autoComplete="tel"
      />
      <PasswordField
        label="Password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        helperText="Use at least 8 characters"
        fullWidth
        margin="normal"
        autoComplete="new-password"
      />
      <PasswordField
        label="Confirm password"
        value={confirmPassword}
        onChange={(event) => setConfirmPassword(event.target.value)}
        fullWidth
        margin="normal"
        autoComplete="new-password"
      />
      <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }} disabled={loading}>
        {loading ? 'Creating account…' : 'Create account'}
      </Button>
      <Button component={RouterLink} to={ROUTES.LOGIN} fullWidth sx={{ mt: 1 }}>
        Back to login
      </Button>
    </Box>
  );
}
