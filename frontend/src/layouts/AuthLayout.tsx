import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import ShieldOutlined from '@mui/icons-material/ShieldOutlined';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { Outlet } from 'react-router-dom';
import { BrandMark } from '../components/brand/BrandMark';
import { ORG_LOGO_WORDMARK, ORG_NAME } from '../constants/brand';

const HIGHLIGHTS = [
  {
    icon: ShieldOutlined,
    title: 'Role-based access',
    body: 'Keep sales, delivery, HR, and finance data in the right hands.',
  },
  {
    icon: MailOutlined,
    title: 'Email-backed accounts',
    body: 'Verification, password resets, and operational alerts from one mailer.',
  },
  {
    icon: CheckCircleOutlined,
    title: 'One workspace',
    body: 'CRM, projects, payroll, helpdesk, and reporting in a single system.',
  },
];

export function AuthLayout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: 'background.default' }}>
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: '42%',
          maxWidth: 520,
          flexDirection: 'column',
          justifyContent: 'space-between',
          bgcolor: '#0b1f33',
          color: '#e8eef5',
          px: 6,
          py: 5,
        }}
      >
        <Box
          component="img"
          src={ORG_LOGO_WORDMARK}
          alt={ORG_NAME}
          sx={{
            width: '100%',
            maxWidth: 360,
            borderRadius: 1.5,
            display: 'block',
            objectFit: 'cover',
          }}
        />
        <Box>
          <Typography variant="h4" sx={{ color: '#fff', mb: 1.5, maxWidth: 360 }}>
            Operate the company from one professional workspace.
          </Typography>
          <Typography sx={{ color: 'rgba(232,238,245,0.72)', mb: 4, maxWidth: 380 }}>
            Sign in to manage customers, delivery, people, and finance with a consistent audit
            trail.
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
              <Box key={title} sx={{ display: 'flex', gap: 1.5 }}>
                <Icon sx={{ mt: 0.25, color: '#7dd3fc' }} fontSize="small" />
                <Box>
                  <Typography sx={{ fontWeight: 600, color: '#fff' }}>{title}</Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(232,238,245,0.68)' }}>
                    {body}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
        <Typography variant="caption" sx={{ color: 'rgba(232,238,245,0.45)' }}>
          Internal use · {ORG_NAME}
        </Typography>
      </Box>
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2, sm: 4 },
          py: { xs: 4, md: 6 },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 440 }}>
          <Box sx={{ display: { xs: 'block', md: 'none' }, mb: 3 }}>
            <BrandMark />
          </Box>
          <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 } }}>
            <Outlet />
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
