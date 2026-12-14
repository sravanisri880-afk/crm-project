import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { ORG_NAME } from '../constants/brand';
import { isTwoFactorEnabled, setTwoFactorEnabled } from '../utils/sessionPrefs';
import {
  getSystemSettingsRequest,
  updateSystemSettingsRequest,
} from '../services/adminApi';
import { isDemoSession } from '../utils/sessionPrefs';

export function SettingsPage() {
  const [twoFactor, setTwoFactor] = useState(isTwoFactorEnabled());
  const [company, setCompany] = useState(ORG_NAME);
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoSession()) {
      return;
    }
    let cancelled = false;
    void getSystemSettingsRequest()
      .then((settings) => {
        if (!cancelled) {
          setCompany(settings.companyName);
          setTimezone(settings.timezone);
          setTwoFactor(settings.twoFactorEnabled);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMessage('Could not load system settings');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function saveSettings() {
    setSaving(true);
    setMessage(null);
    try {
      if (isDemoSession()) {
        setTwoFactorEnabled(twoFactor);
      } else {
        const settings = await updateSystemSettingsRequest({
          companyName: company,
          timezone,
          twoFactorEnabled: twoFactor,
        });
        setCompany(settings.companyName);
        setTimezone(settings.timezone);
        setTwoFactor(settings.twoFactorEnabled);
      }
      setMessage('System settings saved');
    } catch {
      setMessage('Could not save system settings');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Box>
      <PageHeader
        title="System settings"
        subtitle="Organisation defaults, email delivery, security, and two-factor authentication."
        icon={SettingsOutlined}
        iconColor="#475569"
      />
      <Paper variant="outlined" sx={{ p: 3, mb: 3, maxWidth: 640 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Organisation
        </Typography>
        <TextField
          label="Company name"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          fullWidth
          margin="normal"
        />
        <Button variant="contained" onClick={() => void saveSettings()} disabled={saving}>
          Save settings
        </Button>
        {message ? <Alert severity={message.includes('Could not') ? 'error' : 'success'} sx={{ mt: 2 }}>{message}</Alert> : null}
        <TextField
          label="Timezone"
          value={timezone}
          onChange={(event) => setTimezone(event.target.value)}
          fullWidth
          margin="normal"
        />
      </Paper>
      <Paper variant="outlined" sx={{ p: 3, mb: 3, maxWidth: 640 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Email delivery
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Account invitations, password resets, and CRM notifications use the API mailer. Configure
          SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, and CLIENT_URL in the server
          environment. Until SMTP is set, messages are written to the API log in development.
        </Typography>
        <Alert severity="info" sx={{ mt: 2 }}>
          When an admin creates a user, login credentials are emailed. No email verification step is
          required. Operational alerts reuse the same mailer.
        </Alert>
      </Paper>
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 640 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Two-factor authentication
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          When enabled, sign-in asks for a 6-digit authenticator code after the password. The code
          is verified in the browser until the auth API exposes 2FA.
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
          label="Require authenticator code at login"
        />
        {twoFactor ? (
          <Alert severity="info" sx={{ mt: 2 }}>
            Scan this placeholder secret in your authenticator app: <strong>NEXUS-CRM-2FA</strong>.
            Any 6-digit code is accepted in this frontend preview.
          </Alert>
        ) : null}
      </Paper>
    </Box>
  );
}
