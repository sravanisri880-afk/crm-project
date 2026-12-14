import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined';
import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined';
import BeachAccessOutlined from '@mui/icons-material/BeachAccessOutlined';
import ConfirmationNumberOutlined from '@mui/icons-material/ConfirmationNumberOutlined';
import DashboardCustomizeOutlined from '@mui/icons-material/DashboardCustomizeOutlined';
import PersonSearchOutlined from '@mui/icons-material/PersonSearchOutlined';
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined';
import SupportAgentOutlined from '@mui/icons-material/SupportAgentOutlined';
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined';
import WorkOutlineOutlined from '@mui/icons-material/WorkOutlineOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useState, type ComponentType } from 'react';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import { Link as RouterLink } from 'react-router-dom';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { SimpleMeterList } from '../components/common/SimpleMeterList';
import { StatCard } from '../components/common/StatCard';
import { ROUTES } from '../constants/routes';
import { canAccessGroup } from '../constants/roles';
import type { TableRow } from '../data/mockData';
import { MOCK_FOLLOW_UPS, MOCK_LEADS, MOCK_TICKETS } from '../data/mockData';
import { useCurrentRole } from '../hooks/useCurrentRole';
import { getApiErrorMessage } from '../services/leadsApi';
import {
  getOverviewDashboardRequest,
  overviewDashboardStatsToCards,
} from '../services/overviewDashboardApi';
import { isDemoSession } from '../utils/sessionPrefs';

type AppIcon = ComponentType<SvgIconProps>;

const MOCK_STATS: { label: string; value: string; hint: string; icon: AppIcon; color: string }[] = [
  {
    label: 'Open pipeline',
    value: '₹41.4L',
    hint: '4 active opportunities',
    icon: TrendingUpOutlined,
    color: '#059669',
  },
  {
    label: 'Active projects',
    value: '3',
    hint: '1 at risk',
    icon: WorkOutlineOutlined,
    color: '#7c3aed',
  },
  {
    label: 'Open tickets',
    value: '3',
    hint: '1 SLA alert',
    icon: SupportAgentOutlined,
    color: '#2563eb',
  },
  {
    label: 'Outstanding AR',
    value: '₹10.7L',
    hint: '1 overdue invoice',
    icon: AccountBalanceWalletOutlined,
    color: '#d97706',
  },
];

const MOCK_HEALTH = [
  { label: 'Sales conversion', value: 28 },
  { label: 'Project on-time', value: 74 },
  { label: 'SLA compliance', value: 96 },
  { label: 'Attendance today', value: 67 },
];

const MOCK_LEAD_ROWS: TableRow[] = MOCK_LEADS.slice(0, 4);

const MOCK_FEED_ROWS: TableRow[] = [
  ...MOCK_FOLLOW_UPS.map((row) => ({
    id: row.id,
    subject: row.subject,
    status: row.status,
  })),
  ...MOCK_TICKETS.slice(0, 2).map((row) => ({
    id: row.id,
    subject: String(row.subject),
    status: row.status,
  })),
];

const STAT_META: Record<string, { icon: AppIcon; color: string }> = {
  'Open pipeline': { icon: TrendingUpOutlined, color: '#059669' },
  'Active projects': { icon: WorkOutlineOutlined, color: '#7c3aed' },
  'Open tickets': { icon: SupportAgentOutlined, color: '#2563eb' },
  'Outstanding AR': { icon: AccountBalanceWalletOutlined, color: '#d97706' },
};

export function OverviewDashboard() {
  const role = useCurrentRole();
  const canCrm = canAccessGroup(role, 'crm');
  const canHelpdesk = canAccessGroup(role, 'helpdesk');
  const canMe = canAccessGroup(role, 'me');
  const canReports = canAccessGroup(role, 'reports');
  const live = !isDemoSession();

  const [stats, setStats] = useState(MOCK_STATS);
  const [health, setHealth] = useState(MOCK_HEALTH);
  const [leadRows, setLeadRows] = useState<TableRow[]>(MOCK_LEAD_ROWS);
  const [feedRows, setFeedRows] = useState<TableRow[]>(MOCK_FEED_ROWS);
  const [loading, setLoading] = useState(live);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!live) {
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getOverviewDashboardRequest();
        if (cancelled) {
          return;
        }
        setStats(
          overviewDashboardStatsToCards(data.stats).map((stat) => ({
            ...stat,
            icon: STAT_META[stat.label]?.icon ?? SpaceDashboardOutlined,
            color: STAT_META[stat.label]?.color ?? '#0284c7',
          })),
        );
        setHealth(data.moduleHealth.map((row) => ({ label: row.label, value: row.value })));
        setLeadRows(
          data.latestLeads.map((row) => ({
            id: row.id,
            name: row.name,
            company: row.company,
            status: row.status,
          })),
        );
        setFeedRows(
          data.followUpsAndTickets.map((row) => ({
            id: row.id,
            subject: row.subject,
            status: row.status,
          })),
        );
      } catch (caught) {
        if (!cancelled) {
          setError(getApiErrorMessage(caught, 'Could not load dashboard'));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [live]);

  const showHealth = !live || isDemoSession() || health.length > 0;

  return (
    <Box>
      <PageHeader
        title="Dashboard"
        subtitle="Live snapshot of sales, delivery, people, and support."
        icon={SpaceDashboardOutlined}
        iconColor="#0284c7"
        actions={
          canReports ? (
            <Button
              component={RouterLink}
              to={ROUTES.REPORTS_CUSTOM}
              variant="outlined"
              startIcon={<DashboardCustomizeOutlined />}
            >
              Custom report
            </Button>
          ) : null
        }
      />
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={32} />
        </Box>
      ) : (
        <>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {stats.map((stat) => (
              <Grid key={stat.label} size={{ xs: 12, sm: 6, md: 3 }}>
                <StatCard
                  label={stat.label}
                  value={stat.value}
                  hint={stat.hint}
                  icon={stat.icon}
                  color={stat.color}
                />
              </Grid>
            ))}
          </Grid>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {showHealth ? (
              <Grid size={{ xs: 12, md: 6 }}>
                <SimpleMeterList title="Module health" rows={health} />
              </Grid>
            ) : null}
            <Grid size={{ xs: 12, md: showHealth ? 6 : 12 }}>
              <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  Quick actions
                </Typography>
                <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
                  {canCrm ? (
                    <Button
                      component={RouterLink}
                      to={ROUTES.CRM_LEADS}
                      variant="contained"
                      startIcon={<PersonSearchOutlined />}
                    >
                      New lead
                    </Button>
                  ) : null}
                  {canHelpdesk ? (
                    <Button
                      component={RouterLink}
                      to={ROUTES.HD_TICKETS}
                      variant="outlined"
                      startIcon={<ConfirmationNumberOutlined />}
                    >
                      Create ticket
                    </Button>
                  ) : null}
                  {canMe ? (
                    <Button
                      component={RouterLink}
                      to={ROUTES.MY_TIMESHEETS}
                      variant="outlined"
                      startIcon={<AccessTimeOutlined />}
                    >
                      Log time
                    </Button>
                  ) : null}
                  {canMe ? (
                    <Button
                      component={RouterLink}
                      to={ROUTES.MY_LEAVE}
                      variant="outlined"
                      startIcon={<BeachAccessOutlined />}
                    >
                      Request leave
                    </Button>
                  ) : null}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Notifications cover email alerts, follow-up reminders, and SLA warnings. Use search
                  in the header to find records across modules.
                </Typography>
              </Paper>
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, lg: 6 }}>
              <Typography variant="h6" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <PersonSearchOutlined fontSize="small" color="primary" />
                Latest leads
              </Typography>
              <DataTable
                columns={[
                  { key: 'name', label: 'Name' },
                  { key: 'company', label: 'Company' },
                  { key: 'status', label: 'Status' },
                ]}
                rows={leadRows}
              />
            </Grid>
            <Grid size={{ xs: 12, lg: 6 }}>
              <Typography variant="h6" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <ConfirmationNumberOutlined fontSize="small" color="primary" />
                Follow-ups & tickets
              </Typography>
              <DataTable
                columns={[
                  { key: 'subject', label: 'Item' },
                  { key: 'status', label: 'Status' },
                ]}
                rows={feedRows}
              />
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
}
