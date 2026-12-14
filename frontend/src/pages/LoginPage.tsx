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
import { clearAuthFeedback, loginUser } from '../store/authSlice';
import { isValidEmail } from '../utils/validation';
import { isTwoFactorEnabled } from '../utils/sessionPrefs';

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error, info } = useAppSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      dispatch(clearAuthFeedback());
    };
  }, [dispatch]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextEmailError = !email.trim()
      ? 'Email is required'
      : isValidEmail(email)
        ? null
        : 'Enter a valid email address';
    const nextPasswordError = password ? null : 'Password is required';
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) {
      return;
    }

    if (isTwoFactorEnabled() && step === 'credentials') {
      setStep('otp');
      return;
    }
    if (step === 'otp' && !/^\d{6}$/.test(otp)) {
      setOtpError('Enter the 6-digit authenticator code');
      return;
    }
    setOtpError(null);

    const result = await dispatch(loginUser({ email: email.trim(), password }));
    if (loginUser.fulfilled.match(result)) {
      void navigate(ROUTES.DASHBOARD, { replace: true });
    }
  }

  const loading = status === 'loading';

  return (
    <Box component="form" onSubmit={(event) => void handleSubmit(event)}>
      <Typography variant="h4" component="h1" gutterBottom>
        Sign in
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Use the email and password from your welcome email, or your existing account.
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
        label="Work email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={Boolean(emailError)}
        helperText={emailError}
        fullWidth
        margin="normal"
        autoComplete="email"
      />
      <PasswordField
        label="Password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={Boolean(passwordError)}
        helperText={passwordError ?? undefined}
        fullWidth
        margin="normal"
        autoComplete="current-password"
        disabled={step === 'otp'}
      />
      {step === 'otp' ? (
        <TextField
          label="Authenticator code"
          value={otp}
          onChange={(event) => setOtp(event.target.value)}
          error={Boolean(otpError)}
          helperText={otpError ?? 'Enter the 6-digit code from your authenticator app'}
          fullWidth
          margin="normal"
          autoComplete="one-time-code"
        />
      ) : null}
      <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }} disabled={loading}>
        {loading ? 'Signing in…' : step === 'otp' ? 'Verify and sign in' : 'Sign in'}
      </Button>
      <Box sx={{ mt: 2 }}>
        <Button component={RouterLink} to={ROUTES.FORGOT_PASSWORD} size="small">
          Forgot password
        </Button>
      </Box>
    </Box>
  );
}
