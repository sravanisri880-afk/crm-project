import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined';
import WorkOutlineOutlined from '@mui/icons-material/WorkOutlineOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined';
import EmojiEventsOutlined from '@mui/icons-material/EmojiEventsOutlined';
import RequestQuoteOutlined from '@mui/icons-material/RequestQuoteOutlined';
import EventOutlined from '@mui/icons-material/EventOutlined';
import FlagOutlined from '@mui/icons-material/FlagOutlined';
import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined';
import TaskAltOutlined from '@mui/icons-material/TaskAltOutlined';
import BeachAccessOutlined from '@mui/icons-material/BeachAccessOutlined';
import PersonAddAltOutlined from '@mui/icons-material/PersonAddAltOutlined';
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined';
import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined';
import MoneyOffOutlined from '@mui/icons-material/MoneyOffOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import { useEffect, useState, type ComponentType } from 'react';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { SimpleMeterList } from '../components/common/SimpleMeterList';
import { StatCard } from '../components/common/StatCard';
import type { TableRow } from '../data/mockData';
import { MOCK_EMPLOYEES, MOCK_INVOICES, MOCK_OPPORTUNITIES, MOCK_PROJECTS } from '../data/mockData';
import { getApiErrorMessage } from '../services/leadsApi';
import {
  getProjectDashboardRequest,
  projectDashboardStatsToCards,
} from '../services/projectDashboardApi';
import {
  getSalesDashboardRequest,
  salesDashboardStatsToCards,
} from '../services/salesDashboardApi';
import {
  getHrDashboardRequest,
  hrDashboardStatsToCards,
} from '../services/hrDashboardApi';
import {
  getFinanceDashboardRequest,
  financeDashboardStatsToCards,
} from '../services/financeDashboardApi';
import { isDemoSession } from '../utils/sessionPrefs';

type DashboardKind = 'sales' | 'projects' | 'hr' | 'finance';
type AppIcon = ComponentType<SvgIconProps>;

const CONFIG: Record<
  DashboardKind,
  {
    title: string;
    subtitle: string;
    icon: AppIcon;
    iconColor: string;
    stats: { label: string; value: string; hint: string; icon: AppIcon; color: string }[];
    meters: { label: string; value: number }[];
  }
> = {
  sales: {
    title: 'Sales dashboard',
    subtitle: 'Pipeline coverage, quotations, and conversion.',
    icon: TrendingUpOutlined,
    iconColor: '#059669',
    stats: [
      {
        label: 'Pipeline',
        value: '₹41.4L',
        hint: 'Open opportunities',
        icon: TrendingUpOutlined,
        color: '#059669',
      },
      {
        label: 'Won this quarter',
        value: '₹9.1L',
        hint: 'Orbit API',
        icon: EmojiEventsOutlined,
        color: '#d97706',
      },
      {
        label: 'Quotes in flight',
        value: '2',
        hint: '₹30.4L',
        icon: RequestQuoteOutlined,
        color: '#2563eb',
      },
      {
        label: 'Follow-ups due',
        value: '2',
        hint: 'This week',
        icon: EventOutlined,
        color: '#7c3aed',
      },
    ],
    meters: [
      { label: 'Lead to qualified', value: 40 },
      { label: 'Proposal to win', value: 28 },
      { label: 'Quote acceptance', value: 33 },
    ],
  },
  projects: {
    title: 'Project dashboard',
    subtitle: 'Delivery health, milestones, and utilisation.',
    icon: WorkOutlineOutlined,
    iconColor: '#7c3aed',
    stats: [
      {
        label: 'Active projects',
        value: '3',
        hint: '1 on hold',
        icon: WorkOutlineOutlined,
        color: '#7c3aed',
      },
      {
        label: 'Delayed milestones',
        value: '1',
        hint: 'Cedar TMS pilot',
        icon: FlagOutlined,
        color: '#e11d48',
      },
      {
        label: 'Hours this week',
        value: '21.5',
        hint: 'Timesheets',
        icon: AccessTimeOutlined,
        color: '#0891b2',
      },
      {
        label: 'Open tasks',
        value: '3',
        hint: '1 urgent',
        icon: TaskAltOutlined,
        color: '#2563eb',
      },
    ],
    meters: [
      { label: 'Helios EHR', value: 62 },
      { label: 'Cedar TMS', value: 30 },
      { label: 'Nimbus LMS', value: 18 },
    ],
  },
  hr: {
    title: 'HR dashboard',
    subtitle: 'Headcount, attendance, leave, and payroll.',
    icon: GroupsOutlined,
    iconColor: '#e11d48',
    stats: [
      {
        label: 'Headcount',
        value: '10',
        hint: '5 departments',
        icon: GroupsOutlined,
        color: '#e11d48',
      },
      {
        label: 'On leave',
        value: '0',
        hint: 'All present',
        icon: BeachAccessOutlined,
        color: '#0891b2',
      },
      {
        label: 'Open roles',
        value: '2',
        hint: 'Recruitment',
        icon: PersonAddAltOutlined,
        color: '#7c3aed',
      },
      {
        label: 'August payroll',
        value: '₹15.2L',
        hint: 'Processing',
        icon: PaymentsOutlined,
        color: '#d97706',
      },
    ],
    meters: [
      { label: 'Attendance', value: 67 },
      { label: 'Leave utilisation', value: 22 },
      { label: 'Offer accept rate', value: 70 },
    ],
  },
  finance: {
    title: 'Finance dashboard',
    subtitle: 'Revenue, collections, expenses, and cash.',
    icon: AccountBalanceOutlined,
    iconColor: '#d97706',
    stats: [
      {
        label: 'Cash',
        value: '₹107.4L',
        hint: 'Two bank accounts',
        icon: AccountBalanceWalletOutlined,
        color: '#059669',
      },
      {
        label: 'AR outstanding',
        value: '₹10.7L',
        hint: '1 overdue',
        icon: DescriptionOutlined,
        color: '#e11d48',
      },
      {
        label: 'AP pending',
        value: '₹7.2L',
        hint: 'Dell laptops',
        icon: ShoppingCartOutlined,
        color: '#2563eb',
      },
      {
        label: 'Expenses pending',
        value: '₹42k',
        hint: 'Software claim',
        icon: MoneyOffOutlined,
        color: '#d97706',
      },
    ],
    meters: [
      { label: 'Collection efficiency', value: 81 },
      { label: 'Opex vs budget', value: 64 },
      { label: 'Payroll vs revenue', value: 48 },
    ],
  },
};

const TABLES: Record<
  DashboardKind,
  { title: string; columns: { key: string; label: string }[]; rows: TableRow[] }
> = {
  sales: {
    title: 'Open opportunities',
    columns: [
      { key: 'name', label: 'Opportunity' },
      { key: 'customer', label: 'Customer' },
      { key: 'amount', label: 'Amount' },
      { key: 'stage', label: 'Stage' },
    ],
    rows: MOCK_OPPORTUNITIES,
  },
  projects: {
    title: 'Projects',
    columns: [
      { key: 'name', label: 'Project' },
      { key: 'customer', label: 'Customer' },
      { key: 'health', label: 'Health' },
      { key: 'status', label: 'Status' },
    ],
    rows: MOCK_PROJECTS,
  },
  hr: {
    title: 'Employees',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'department', label: 'Department' },
      { key: 'designation', label: 'Designation' },
      { key: 'status', label: 'Status' },
    ],
    rows: MOCK_EMPLOYEES,
  },
  finance: {
    title: 'Invoices',
    columns: [
      { key: 'id', label: 'Invoice' },
      { key: 'party', label: 'Customer' },
      { key: 'amount', label: 'Amount' },
      { key: 'status', label: 'Status' },
    ],
    rows: MOCK_INVOICES,
  },
};

const PROJECT_STAT_META: Record<string, { icon: AppIcon; color: string }> = {
  'Active projects': { icon: WorkOutlineOutlined, color: '#7c3aed' },
  'Delayed milestones': { icon: FlagOutlined, color: '#e11d48' },
  'Hours this week': { icon: AccessTimeOutlined, color: '#0891b2' },
  'Open tasks': { icon: TaskAltOutlined, color: '#2563eb' },
};

const SALES_STAT_META: Record<string, { icon: AppIcon; color: string }> = {
  Pipeline: { icon: TrendingUpOutlined, color: '#059669' },
  'Won this quarter': { icon: EmojiEventsOutlined, color: '#d97706' },
  'Quotes in flight': { icon: RequestQuoteOutlined, color: '#2563eb' },
  'Follow-ups due': { icon: EventOutlined, color: '#7c3aed' },
};

const HR_STAT_META: Record<string, { icon: AppIcon; color: string }> = {
  Headcount: { icon: GroupsOutlined, color: '#e11d48' },
  'On leave': { icon: BeachAccessOutlined, color: '#0891b2' },
  'Open roles': { icon: PersonAddAltOutlined, color: '#7c3aed' },
};

function hrStatMeta(label: string): { icon: AppIcon; color: string } {
  if (HR_STAT_META[label]) {
    return HR_STAT_META[label];
  }
  if (label.endsWith(' payroll')) {
    return { icon: PaymentsOutlined, color: '#d97706' };
  }
  return { icon: GroupsOutlined, color: '#e11d48' };
}

const FINANCE_STAT_META: Record<string, { icon: AppIcon; color: string }> = {
  Cash: { icon: AccountBalanceWalletOutlined, color: '#059669' },
  'AR outstanding': { icon: DescriptionOutlined, color: '#e11d48' },
  'AP pending': { icon: ShoppingCartOutlined, color: '#2563eb' },
  'Expenses pending': { icon: MoneyOffOutlined, color: '#d97706' },
};

interface ModuleDashboardProps {
  kind: DashboardKind;
}

export function ModuleDashboard({ kind }: ModuleDashboardProps) {
  const config = CONFIG[kind];
  const table = TABLES[kind];
  const liveSales = kind === 'sales' && !isDemoSession();
  const liveProjects = kind === 'projects' && !isDemoSession();
  const liveHr = kind === 'hr' && !isDemoSession();
  const liveFinance = kind === 'finance' && !isDemoSession();
  const liveDashboard = liveSales || liveProjects || liveHr || liveFinance;

  const [liveStats, setLiveStats] = useState(config.stats);
  const [liveRows, setLiveRows] = useState<TableRow[]>(table.rows);
  const [liveMeters, setLiveMeters] = useState(config.meters);
  const [loading, setLoading] = useState(liveDashboard);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!liveDashboard) {
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        if (liveSales) {
          const data = await getSalesDashboardRequest();
          if (cancelled) {
            return;
          }
          setLiveStats(
            salesDashboardStatsToCards(data.stats).map((stat) => ({
              ...stat,
              icon: SALES_STAT_META[stat.label]?.icon ?? TrendingUpOutlined,
              color: SALES_STAT_META[stat.label]?.color ?? '#059669',
            })),
          );
          setLiveMeters(data.trends.map((row) => ({ label: row.label, value: row.value })));
          setLiveRows(
            data.opportunities.map((row, index) => ({
              id: `${row.name}-${row.customer}-${index}`,
              name: row.name,
              customer: row.customer,
              amount: row.amount,
              stage: row.stage,
            })),
          );
        } else if (liveHr) {
          const data = await getHrDashboardRequest();
          if (cancelled) {
            return;
          }
          setLiveStats(
            hrDashboardStatsToCards(data.stats).map((stat) => {
              const meta = hrStatMeta(stat.label);
              return {
                ...stat,
                icon: meta.icon,
                color: meta.color,
              };
            }),
          );
          setLiveMeters(data.trends.map((row) => ({ label: row.label, value: row.value })));
          setLiveRows(
            data.employees.map((row, index) => ({
              id: `${row.name}-${row.department}-${index}`,
              name: row.name,
              department: row.department,
              designation: row.designation,
              status: row.status,
            })),
          );
        } else if (liveFinance) {
          const data = await getFinanceDashboardRequest();
          if (cancelled) {
            return;
          }
          setLiveStats(
            financeDashboardStatsToCards(data.stats).map((stat) => ({
              ...stat,
              icon: FINANCE_STAT_META[stat.label]?.icon ?? AccountBalanceOutlined,
              color: FINANCE_STAT_META[stat.label]?.color ?? '#d97706',
            })),
          );
          setLiveMeters(data.trends.map((row) => ({ label: row.label, value: row.value })));
          setLiveRows(
            data.invoices.map((row, index) => ({
              id: row.id || `inv-${index}`,
              party: row.party,
              amount: row.amount,
              status: row.status,
            })),
          );
        } else {
          const data = await getProjectDashboardRequest();
          if (cancelled) {
            return;
          }
          setLiveStats(
            projectDashboardStatsToCards(data.stats).map((stat) => ({
              ...stat,
              icon: PROJECT_STAT_META[stat.label]?.icon ?? WorkOutlineOutlined,
              color: PROJECT_STAT_META[stat.label]?.color ?? '#7c3aed',
            })),
          );
          setLiveMeters(data.trends.map((row) => ({ label: row.label, value: row.value })));
          setLiveRows(
            data.projects.map((row, index) => ({
              id: `${row.name}-${row.customer}-${index}`,
              name: row.name,
              customer: row.customer,
              health: row.health,
              status: row.status,
            })),
          );
        }
      } catch (caught) {
        if (!cancelled) {
          const fallback = liveSales
            ? 'Could not load sales dashboard'
            : liveHr
              ? 'Could not load HR dashboard'
              : liveFinance
                ? 'Could not load finance dashboard'
                : 'Could not load project dashboard';
          setError(getApiErrorMessage(caught, fallback));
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
  }, [liveDashboard, liveSales, liveHr, liveFinance]);

  const stats = liveDashboard ? liveStats : config.stats;
  const rows = liveDashboard ? liveRows : table.rows;
  const meters = liveDashboard ? liveMeters : config.meters;
  const showMeters =
    (kind !== 'projects' && kind !== 'sales' && kind !== 'hr' && kind !== 'finance') ||
    isDemoSession() ||
    meters.length > 0;

  return (
    <Box>
      <PageHeader
        title={config.title}
        subtitle={config.subtitle}
        icon={config.icon}
        iconColor={config.iconColor}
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
          <Grid container spacing={2}>
            {showMeters ? (
              <Grid size={{ xs: 12, md: 4 }}>
                <SimpleMeterList title="Trends" rows={meters} />
              </Grid>
            ) : null}
            <Grid size={{ xs: 12, md: showMeters ? 8 : 12 }}>
              <DataTable columns={table.columns} rows={rows} />
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
}
