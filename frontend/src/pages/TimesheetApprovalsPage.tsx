import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { MODULE_ICONS } from '../constants/moduleIcons';
import { AppRole } from '../constants/roles';
import { ROUTES } from '../constants/routes';
import { useAppSelector } from '../hooks/useStore';
import { listEmployeesRequest } from '../services/employeesApi';
import { getApiErrorMessage } from '../services/leadsApi';
import {
  approveMyTimesheetWeekRequest,
  listMyTimesheetProjectOptionsRequest,
  listMyTimesheetWeekApprovalsRequest,
  revertMyTimesheetWeekRequest,
} from '../services/myTimesheetsApi';
import type { EmployeeListItem } from '../types/employee';
import type {
  MyTimesheetWeekApprovalItem,
  MyTimesheetWeekApprovalStatus,
  MyTimesheetWeekApprovalStatusFilter,
} from '../types/myTimesheet';
import {
  addDays,
  startOfWeekMonday,
  toIsoDateLocal,
} from '../utils/timesheetWeek';

const STATUS_CHIP: Record<
  MyTimesheetWeekApprovalStatus,
  { label: string; color: 'warning' | 'success' | 'error' | 'default' }
> = {
  PENDING_APPROVAL: { label: 'Pending Approval', color: 'warning' },
  APPROVED: { label: 'Approved', color: 'success' },
  REVERTED: { label: 'Reverted', color: 'error' },
  INCOMPLETE: { label: 'Incomplete', color: 'default' },
};

const LEGEND = [
  { color: '#ef6c00', label: 'Pending Approval' },
  { color: '#2e7d32', label: 'Approved' },
  { color: '#c62828', label: 'Reverted' },
  { color: '#9e9e9e', label: 'Incomplete' },
] as const;

function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatWeekRange(fromIso: string, toIso: string): string {
  return `${formatDisplayDate(fromIso)} – ${formatDisplayDate(toIso)}`;
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <Stack
  direction="row"
  spacing={1}
  sx={{ alignItems: 'center' }}
>
  <Box
    sx={{
      width: 12,
      height: 12,
      borderRadius: '50%',
      bgcolor: color,
      flexShrink: 0,
      boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.12)',
    }}
  />
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Stack>
  );
}

function canAccessApprovals(role: string | undefined): boolean {
  return role === AppRole.SUPER_ADMIN || role === AppRole.ADMIN;
}

export function TimesheetApprovalsPage() {
  const authUser = useAppSelector((state) => state.auth.user);
  const allowed = canAccessApprovals(authUser?.role);

  const today = useMemo(() => new Date(), []);
  const [weekMonday, setWeekMonday] = useState(() => startOfWeekMonday(today));
  const weekFrom = toIsoDateLocal(weekMonday);
  const weekTo = toIsoDateLocal(addDays(weekMonday, 6));

  const [employeeId, setEmployeeId] = useState('');
  const [project, setProject] = useState('');
  const [status, setStatus] = useState<'' | MyTimesheetWeekApprovalStatusFilter>('');
  const [appliedEmployeeId, setAppliedEmployeeId] = useState('');
  const [appliedProject, setAppliedProject] = useState('');
  const [appliedStatus, setAppliedStatus] = useState<'' | MyTimesheetWeekApprovalStatusFilter>('');

  const [employees, setEmployees] = useState<EmployeeListItem[]>([]);
  const [projects, setProjects] = useState<string[]>([]);
  const [rows, setRows] = useState<MyTimesheetWeekApprovalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const loadFilters = useCallback(async () => {
    const [projectNames, employeeResult] = await Promise.all([
      listMyTimesheetProjectOptionsRequest().catch(() => [] as string[]),
      listEmployeesRequest().catch(() => null),
    ]);
    setProjects(projectNames);
    setEmployees(employeeResult?.employees ?? []);
  }, []);

  const loadApprovals = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listMyTimesheetWeekApprovalsRequest({
        from: weekFrom,
        to: weekTo,
        employeeId: appliedEmployeeId || undefined,
        project: appliedProject || undefined,
        status: appliedStatus || undefined,
        page: 1,
        limit: 100,
      });
      setRows(result.approvals);
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not load timesheet approvals'));
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [weekFrom, weekTo, appliedEmployeeId, appliedProject, appliedStatus]);

  useEffect(() => {
    if (!allowed) {
      return;
    }
    void loadFilters();
  }, [allowed, loadFilters]);

  useEffect(() => {
    if (!allowed) {
      return;
    }
    void loadApprovals();
  }, [allowed, loadApprovals]);

  if (!allowed) {
    return <Navigate to={ROUTES.MY_TIMESHEETS} replace />;
  }

  function applyFilters() {
    setAppliedEmployeeId(employeeId);
    setAppliedProject(project);
    setAppliedStatus(status);
  }

  function goPreviousWeek() {
    setWeekMonday((current) => addDays(current, -7));
  }

  function goNextWeek() {
    setWeekMonday((current) => addDays(current, 7));
  }

  async function handleApprove(row: MyTimesheetWeekApprovalItem) {
    setActingId(row.id);
    setError(null);
    setInfo(null);
    try {
      await approveMyTimesheetWeekRequest({
        employeeId: row.employeeId,
        projectId: row.projectId,
        from: row.weekFrom,
        to: row.weekTo,
      });
      setInfo(`Approved timesheets for ${row.employee} · ${row.project}.`);
      await loadApprovals();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not approve week timesheets'));
    } finally {
      setActingId(null);
    }
  }

  async function handleRevert(row: MyTimesheetWeekApprovalItem) {
    setActingId(row.id);
    setError(null);
    setInfo(null);
    try {
      await revertMyTimesheetWeekRequest({
        employeeId: row.employeeId,
        projectId: row.projectId,
        from: row.weekFrom,
        to: row.weekTo,
      });
      setInfo(`Reverted timesheets for ${row.employee} · ${row.project}.`);
      await loadApprovals();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not revert week timesheets'));
    } finally {
      setActingId(null);
    }
  }

  const ModuleIcon = MODULE_ICONS.timesheets;
  const employeeOptions = useMemo(() => {
    if (employees.length > 0) {
      return employees.map((employee) => ({
        id: employee._id,
        label: `${employee.name} (${employee.employeeCode})`,
      }));
    }
    const fromRows = new Map<string, string>();
    for (const row of rows) {
      fromRows.set(row.employeeId, `${row.employee} (${row.employeeCode})`);
    }
    return Array.from(fromRows.entries()).map(([id, label]) => ({ id, label }));
  }, [employees, rows]);

  return (
    <Box>
      <PageHeader
        title="Timesheet Approvals (Admin)"
        subtitle="Review and approve or revert employee timesheets"
        icon={ModuleIcon}
        iconColor="#0d47a1"
      />

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      ) : null}
      {info ? (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setInfo(null)}>
          {info}
        </Alert>
      ) : null}

      <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, mb: 2, borderRadius: 2 }}>
        <Stack 
          direction={{ xs: 'column', md: 'row' }} 
          spacing={1.5}
          sx={{ 
          flexWrap: 'wrap',
          alignItems: { xs: 'stretch', md: 'center' },
        }}
      >
          <TextField
            select
            size="small"
            label="Employee"
            value={employeeId}
            onChange={(event) => setEmployeeId(event.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">All employees</MenuItem>
            {employeeOptions.map((option) => (
              <MenuItem key={option.id} value={option.id}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Project"
            value={project}
            onChange={(event) => setProject(event.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">All projects</MenuItem>
            {projects.map((name) => (
              <MenuItem key={name} value={name}>
                {name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as '' | MyTimesheetWeekApprovalStatusFilter)
            }
            sx={{ minWidth: 170 }}
          >
            <MenuItem value="">All statuses</MenuItem>
            <MenuItem value="pending">Pending Approval</MenuItem>
            <MenuItem value="approved">Approved</MenuItem>
            <MenuItem value="incomplete">Incomplete</MenuItem>
            <MenuItem value="reverted">Reverted</MenuItem>
          </TextField>
          <Button variant="contained" onClick={applyFilters}>
            Filter
          </Button>
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2.5 }, borderRadius: 2 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{
          mb: 2,
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Week
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formatWeekRange(weekFrom, weekTo)}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackOutlined />}
              onClick={goPreviousWeek}
            >
              Previous Week
            </Button>
            <Button
              variant="outlined"
              endIcon={<ArrowForwardOutlined />}
              onClick={goNextWeek}
            >
              Next Week
            </Button>
          </Stack>
        </Stack>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 960 }}>
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: 'rgba(13, 71, 161, 0.08)',
                    '& th': { fontWeight: 700, whiteSpace: 'nowrap' },
                  }}
                >
                  <TableCell>Employee</TableCell>
                  <TableCell>Project</TableCell>
                  <TableCell>Week Range</TableCell>
                  <TableCell align="right">Total Hours</TableCell>
                  <TableCell sx={{ minWidth: 160 }}>Days Submitted</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                        No timesheet approvals found for this week and filters.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => {
                    const chip = STATUS_CHIP[row.status];
                    const progress =
                      row.expectedWorkingDays > 0
                        ? Math.min(100, (row.daysSubmitted / row.expectedWorkingDays) * 100)
                        : 0;
                    const busy = actingId === row.id;

                    return (
                      <TableRow key={row.id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {row.employee}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {row.employeeCode}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {row.project}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {row.projectCode}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          {formatWeekRange(row.weekFrom, row.weekTo)}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          {row.totalHours.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Stack spacing={0.5}>
                            <Typography variant="caption" color="text.secondary">
                              {row.daysSubmitted} / {row.expectedWorkingDays} days
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={progress}
                              sx={{
                                height: 8,
                                borderRadius: 1,
                                bgcolor: 'rgba(0,0,0,0.06)',
                              }}
                              color={
                                row.status === 'APPROVED'
                                  ? 'success'
                                  : row.status === 'PENDING_APPROVAL'
                                    ? 'warning'
                                    : 'inherit'
                              }
                            />
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip size="small" label={chip.label} color={chip.color} variant="outlined" />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              disabled={!row.canApprove || busy}
                              onClick={() => void handleApprove(row)}
                            >
                              {busy ? '…' : 'Approve'}
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              disabled={!row.canRevert || busy}
                              onClick={() => void handleRevert(row)}
                            >
                              Revert
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        
        <Stack
  direction="row"
  spacing={2}
  sx={{
    mt: 2.5,
    pt: 2,
    borderTop: '1px solid',
    borderColor: 'divider',
    flexWrap: 'wrap',
  }}
>
  {LEGEND.map((item) => (
    <LegendDot
      key={item.label}
      color={item.color}
      label={item.label}
    />
  ))}
</Stack>
      </Paper>
    </Box>
  );
}
