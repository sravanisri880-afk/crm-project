import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import FolderSpecialOutlined from '@mui/icons-material/FolderSpecialOutlined';
import HandshakeOutlined from '@mui/icons-material/HandshakeOutlined';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import SupportAgentOutlined from '@mui/icons-material/SupportAgentOutlined';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import type { ComponentType } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { BrandMark } from '../components/brand/BrandMark';
import { ModuleGlyph } from '../components/common/ModuleIcons';
import { ORG_NAME } from '../constants/brand';
import { ROUTES } from '../constants/routes';

const MODULES: {
  title: string;
  body: string;
  icon: ComponentType<SvgIconProps>;
  color: string;
}[] = [
  {
    title: 'CRM / Sales',
    body: 'Leads, customers, opportunities, follow-ups, quotations, and pipeline.',
    icon: HandshakeOutlined,
    color: '#059669',
  },
  {
    title: 'Projects',
    body: 'Tasks, assignments, timesheets, milestones, and delivery reports.',
    icon: AccountTreeOutlined,
    color: '#7c3aed',
  },
  {
    title: 'HR & Payroll',
    body: 'Directory, attendance, leave, payroll, salary slips, and recruitment.',
    icon: BadgeOutlined,
    color: '#e11d48',
  },
  {
    title: 'Finance',
    body: 'Chart of accounts, invoices, purchases, payments, expenses, and banking.',
    icon: AccountBalanceOutlined,
    color: '#d97706',
  },
  {
    title: 'Helpdesk',
    body: 'Tickets and support assignments.',
    icon: SupportAgentOutlined,
    color: '#2563eb',
  },
  {
    title: 'Assets & Docs',
    body: 'Hardware, warranties, licenses, contracts, policies, and file storage.',
    icon: FolderSpecialOutlined,
    color: '#0891b2',
  },
];

export function HomePage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        elevation={0}
        color="inherit"
        sx={{ borderBottom: 1, borderColor: 'divider', color: 'text.primary' }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <Box sx={{ flexGrow: 1 }}>
            <BrandMark />
          </Box>
          <Button variant="contained" component={RouterLink} to={ROUTES.LOGIN}>
            Sign in
          </Button>
        </Toolbar>
      </AppBar>
      <Container sx={{ py: { xs: 6, md: 10 } }}>
        <Typography variant="overline" color="primary" sx={{ fontWeight: 700, letterSpacing: 1.4 }}>
          {ORG_NAME}
        </Typography>
        <Typography variant="h3" component="h1" sx={{ mt: 1, mb: 2, maxWidth: 720 }}>
          A professional CRM and ERP workspace for your IT company.
        </Typography>
        <Typography
          variant="h6"
          component="p"
          color="text.secondary"
          sx={{ maxWidth: 680, mb: 4, fontWeight: 400 }}
        >
          Sales, delivery, people, finance, support, and administration in one system — with
          verified email accounts and role-based access from leadership to employee, plus a client
          portal.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, mb: 7, flexWrap: 'wrap' }}>
          <Button variant="contained" size="large" component={RouterLink} to={ROUTES.LOGIN}>
            Sign in
          </Button>
        </Box>
        <Grid container spacing={2}>
          {MODULES.map((module) => (
            <Grid key={module.title} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                    <ModuleGlyph icon={module.icon} color={module.color} size={44} />
                    <Typography variant="h6">{module.title}</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {module.body}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
