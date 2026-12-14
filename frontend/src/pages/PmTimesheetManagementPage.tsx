import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useMemo, useState, type ReactNode, type SyntheticEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { StatusChip } from '../components/common/StatusChip';
import { MODULE_ICONS } from '../constants/moduleIcons';
import { AppRole } from '../constants/roles';
import { ROUTES } from '../constants/routes';
import { useAppSelector } from '../hooks/useStore';
import { getApiErrorMessage } from '../services/leadsApi';
import { listMyLeaveRequest } from '../services/myLeaveApi';
import {
  approveMyTimesheetWeekRequest,
  createMyTimesheetRequest,
  deleteMyTimesheetRequest,
  listMyTimesheetsRequest,
  submitMyTimesheetRequest,
  listMyTimesheetWeekApprovalsRequest,
  revertMyTimesheetWeekRequest,
  updateMyTimesheetRequest,
} from '../services/myTimesheetsApi';
import type { MyLeaveListItem } from '../types/myLeave';
import type {
  MyTimesheetListItem,
  MyTimesheetWeekApprovalItem,
  MyTimesheetWeekApprovalStatus,
} from '../types/myTimesheet';
import {
  formatAmPm,
} from '../utils/timesheetTimeSlots';
import {
  addDays,
  hoursBetween,
  parseIsoDateLocal,
  startOfWeekMonday,
  toIsoDateLocal,
  weekDaysFromMonday,
  isTimesheetDateWritable,
} from '../utils/timesheetWeek';

type TabKey = 'my' | 'team';

/** Keeps selected week when switching My ↔ Team routes (component remounts). */
let sharedPmTimesheetWeekMondayIso: string | null = null;

type RowTone = 'leave' | 'approved' | 'pending' | 'nonWorking' | 'today' | 'none';

const ROW_BG: Record<RowTone, string> = {
  leave: 'rgba(198, 40, 40, 0.10)',
  approved: 'rgba(46, 125, 50, 0.12)',
  pending: 'rgba(239, 108, 0, 0.12)',
  nonWorking: 'rgba(97, 97, 97, 0.12)',
  today: 'rgba(25, 118, 210, 0.06)',
  none: 'transparent',
};

const TEAM_STATUS_CHIP: Record<
  MyTimesheetWeekApprovalStatus,
  { label: string; color: 'warning' | 'success' | 'error' | 'default' }
> = {
  PENDING_APPROVAL: { label: 'Pending Approval', color: 'warning' },
  APPROVED: { label: 'Approved', color: 'success' },
  REVERTED: { label: 'Reverted', color: 'error' },
  INCOMPLETE: { label: 'Incomplete', color: 'default' },
};

interface DayDraft {
  project: string;
  login: string;
  logout: string;
  timesheetId: string;
  status: string;
  hours: number;
}

function emptyDraft(): DayDraft {
  return { project: '', login: '', logout: '', timesheetId: '', status: '', hours: 0 };
}

function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatWeekRangeLabel(monday: Date): string {
  const sunday = addDays(monday, 6);
  return `${formatDisplayDate(toIsoDateLocal(monday))} – ${formatDisplayDate(toIsoDateLocal(sunday))}`;
}

function approvedLeaveOnDate(leaves: MyLeaveListItem[], isoDate: string): MyLeaveListItem | null {
  return (
    leaves.find((leave) => {
      if (String(leave.status).toUpperCase() !== 'APPROVED') {
        return false;
      }
      return leave.from <= isoDate && isoDate <= leave.to;
    }) ?? null
  );
}

function resolveRowTone(args: {
  isNonWorking: boolean;
  status: string;
  onLeave: boolean;
  isToday: boolean;
}): RowTone {
  if (args.onLeave) {
    return 'leave';
  }
  const status = args.status.toUpperCase();
  if (status === 'APPROVED') {
    return 'approved';
  }
  if (status === 'PENDING' || status === 'SUBMITTED') {
    return 'pending';
  }
  if (args.isNonWorking) {
    return 'nonWorking';
  }
  if (args.isToday) {
    return 'today';
  }
  return 'none';
}

function daySatisfiesNextLock(
  isoDate: string,
  isNonWorking: boolean,
  byDate: Map<string, MyTimesheetListItem>,
  leaves: MyLeaveListItem[],
): boolean {
  if (isNonWorking) {
    return true;
  }
  if (approvedLeaveOnDate(leaves, isoDate)) {
    return true;
  }
  const sheet = byDate.get(isoDate);
  return String(sheet?.status ?? '').toUpperCase() === 'APPROVED';
}

function canAccessPmTimesheetManagement(role: string | undefined): boolean {
  return (
    role === AppRole.PROJECT_MANAGER ||
    role === AppRole.SUPER_ADMIN ||
    role === AppRole.ADMIN
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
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

/**
 * Project Manager Timesheet Management — My Timesheet + Team Timesheet tabs.
 * Reuses existing my-timesheets submit APIs and week approvals APIs (scoped by backend).
 */
export function PmTimesheetManagementPage() {
  const authUser = useAppSelector((state) => state.auth.user);
  const allowed = canAccessPmTimesheetManagement(authUser?.role);
  const authUserId = authUser?.id ?? '';

  const location = useLocation();
  const navigate = useNavigate();
  const tab: TabKey =
    location.pathname === ROUTES.MY_TEAM_TIMESHEET ||
    location.pathname === ROUTES.PM_TEAM_TIMESHEET
      ? 'team'
      : 'my';

  const myTimesheetPath = ROUTES.MY_TIMESHEETS;
  const teamTimesheetPath = ROUTES.MY_TEAM_TIMESHEET;

  const today = useMemo(() => new Date(), []);
  const [weekMonday, setWeekMonday] = useState(() => {
    if (sharedPmTimesheetWeekMondayIso) {
      return parseIsoDateLocal(sharedPmTimesheetWeekMondayIso);
    }
    return startOfWeekMonday(today);
  });

  useEffect(() => {
    sharedPmTimesheetWeekMondayIso = toIsoDateLocal(weekMonday);
  }, [weekMonday]);
  const weekFrom = toIsoDateLocal(weekMonday);
  const weekTo = toIsoDateLocal(addDays(weekMonday, 6));
  const weekRows = useMemo(() => weekDaysFromMonday(weekMonday), [weekMonday]);
  const todayIso = toIsoDateLocal(today);

  const [timesheets, setTimesheets] = useState<MyTimesheetListItem[]>([]);
  const [leaves, setLeaves] = useState<MyLeaveListItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, DayDraft>>({});
  const [teamRows, setTeamRows] = useState<MyTimesheetWeekApprovalItem[]>([]);
  const [loadingMy, setLoadingMy] = useState(true);
  const [loadingTeam, setLoadingTeam] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actingId, setActingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  /** Only the logged-in PM's rows — never fall back to team/employee timesheets. */
  const ownTimesheets = useMemo(() => {
    if (!authUserId) {
      return [];
    }
    return timesheets.filter((row) => row.employeeUserId === authUserId);
  }, [timesheets, authUserId]);

  const timesheetByDate = useMemo(() => {
    const map = new Map<string, MyTimesheetListItem>();
    for (const row of ownTimesheets) {
      const existing = map.get(row.date);
      if (!existing || row.updatedAt > existing.updatedAt) {
        map.set(row.date, row);
      }
    }
    return map;
  }, [ownTimesheets]);

  const weekCompleteForNext = useMemo(
    () =>
      weekRows.every((row) =>
        daySatisfiesNextLock(row.isoDate, row.isNonWorking, timesheetByDate, leaves),
      ),
    [weekRows, timesheetByDate, leaves],
  );

  const syncDrafts = useCallback(
    (byDate: Map<string, MyTimesheetListItem>) => {
      const next: Record<string, DayDraft> = {};
      for (const day of weekDaysFromMonday(weekMonday)) {
        const sheet = byDate.get(day.isoDate);
        next[day.isoDate] = sheet
          ? {
              project: sheet.project,
              login: sheet.login,
              logout: sheet.logout,
              timesheetId: sheet.id,
              status: sheet.status,
              hours: sheet.hours,
            }
          : emptyDraft();
      }
      setDrafts(next);
    },
    [weekMonday],
  );

  const loadMyWeek = useCallback(async () => {
    setLoadingMy(true);
    setError(null);
    try {
      const [sheetResult, leaveResult] = await Promise.all([
        listMyTimesheetsRequest({ from: weekFrom, to: weekTo, limit: 100, page: 1 }),
        listMyLeaveRequest().catch(
          () =>
            ({
              myLeaveRequests: [],
              total: 0,
              page: 1,
              limit: 50,
              stats: { pending: 0 },
            }) as Awaited<ReturnType<typeof listMyLeaveRequest>>,
        ),
      ]);
      setTimesheets(sheetResult.myTimesheets);
      setLeaves(
        authUserId
          ? leaveResult.myLeaveRequests.filter((row) => row.employeeUserId === authUserId)
          : [],
      );

      const byDate = new Map<string, MyTimesheetListItem>();
      const scoped = authUserId
        ? sheetResult.myTimesheets.filter((row) => row.employeeUserId === authUserId)
        : [];
      for (const row of scoped) {
        const existing = byDate.get(row.date);
        if (!existing || row.updatedAt > existing.updatedAt) {
          byDate.set(row.date, row);
        }
      }
      syncDrafts(byDate);
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not load your timesheet'));
    } finally {
      setLoadingMy(false);
    }
  }, [weekFrom, weekTo, authUserId, syncDrafts]);

  const loadTeamWeek = useCallback(async () => {
    setLoadingTeam(true);
    setError(null);
    try {
      const result = await listMyTimesheetWeekApprovalsRequest({
        from: weekFrom,
        to: weekTo,
        page: 1,
        limit: 100,
      });
      // Team tab: employee timesheets only (exclude the logged-in PM's own rows).
      setTeamRows(
        authUserId
          ? result.approvals.filter((row) => row.employeeUserId !== authUserId)
          : result.approvals,
      );
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not load team timesheets'));
      setTeamRows([]);
    } finally {
      setLoadingTeam(false);
    }
  }, [weekFrom, weekTo, authUserId]);

  useEffect(() => {
    if (!allowed) {
      return;
    }
    void loadMyWeek();
  }, [allowed, loadMyWeek]);

  useEffect(() => {
    if (!allowed || tab !== 'team') {
      return;
    }
    void loadTeamWeek();
  }, [allowed, tab, loadTeamWeek]);

  useEffect(() => {
    syncDrafts(timesheetByDate);
  }, [timesheetByDate, syncDrafts]);

  if (!allowed) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  function handleTabChange(_event: SyntheticEvent, value: TabKey) {
    navigate(value === 'team' ? teamTimesheetPath : myTimesheetPath);
  }

  function goPreviousWeek() {
    setWeekMonday((current) => addDays(current, -7));
  }

  function goNextWeek() {
    if (tab === 'my' && !weekCompleteForNext) {
      return;
    }
    setWeekMonday((current) => addDays(current, 7));
  }

  function updateDraft(isoDate: string, patch: Partial<DayDraft>) {
    setDrafts((current) => {
      const prev = current[isoDate] ?? emptyDraft();
      const merged = { ...prev, ...patch };
      merged.hours = hoursBetween(merged.login, merged.logout) ?? 0;
      return { ...current, [isoDate]: merged };
    });
  }

  function isDayEditable(isoDate: string, isNonWorking: boolean): boolean {
    if (!isTimesheetDateWritable(isoDate, todayIso)) {
      return false;
    }
    if (isNonWorking) {
      return false;
    }
    if (approvedLeaveOnDate(leaves, isoDate)) {
      return false;
    }
    const status = (drafts[isoDate]?.status ?? '').toUpperCase();
    return status !== 'SUBMITTED' && status !== 'APPROVED';
  }

  async function submitSingleDay(isoDate: string): Promise<void> {
    if (!isTimesheetDateWritable(isoDate, todayIso)) {
      throw new Error('Timesheet date cannot be in the future');
    }
    const draft = drafts[isoDate];
    if (!draft?.project || !draft.login || !draft.logout || draft.logout <= draft.login) {
      throw new Error(`Incomplete timesheet for ${formatDisplayDate(isoDate)}`);
    }
    const payload = {
      project: draft.project,
      date: isoDate,
      login: draft.login,
      logout: draft.logout,
    };
    const status = draft.status.toUpperCase();
    let timesheetId = draft.timesheetId;
    if (timesheetId && (status === 'DRAFT' || status === 'REJECTED')) {
      const updated = await updateMyTimesheetRequest(timesheetId, payload);
      timesheetId = updated.id;
    } else if (!timesheetId || status === '') {
      const created = await createMyTimesheetRequest(payload);
      timesheetId = created.id;
    } else {
      throw new Error(`Cannot submit ${formatDisplayDate(isoDate)} — already submitted or approved`);
    }
    await submitMyTimesheetRequest(timesheetId);
  }

  async function submitMyTimesheetWeek() {
    const readyDates = weekRows
      .filter((day) => isDayEditable(day.isoDate, day.isNonWorking))
      .map((day) => day.isoDate)
      .filter((iso) => {
        const draft = drafts[iso];
        return Boolean(draft?.project && draft.login && draft.logout && draft.logout > draft.login);
      });

    if (readyDates.length === 0) {
      setError('Add project, login, and logout on at least one working day before submitting.');
      return;
    }

    setSaving(true);
    setError(null);
    setInfo(null);
    try {
      for (const iso of readyDates) {
        await submitSingleDay(iso);
      }
      setInfo(`Submitted ${readyDates.length} day(s) for approval.`);
      await loadMyWeek();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not submit timesheet'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteDay(isoDate: string) {
    const draft = drafts[isoDate];
    if (!draft) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const status = draft.status.toUpperCase();
      if (draft.timesheetId && status === 'DRAFT') {
        await deleteMyTimesheetRequest(draft.timesheetId);
        setInfo(`Draft deleted for ${formatDisplayDate(isoDate)}.`);
        await loadMyWeek();
        return;
      }
      if (!draft.timesheetId) {
        setDrafts((current) => ({ ...current, [isoDate]: emptyDraft() }));
        return;
      }
      setError('Only draft or unsaved entries can be cleared.');
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not delete draft'));
    } finally {
      setSaving(false);
    }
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
      setInfo(`Approved ${row.employee} · ${row.project}.`);
      await loadTeamWeek();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not approve team timesheet'));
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
      setInfo(`Reverted ${row.employee} · ${row.project}.`);
      await loadTeamWeek();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not revert team timesheet'));
    } finally {
      setActingId(null);
    }
  }

  const ModuleIcon = MODULE_ICONS.timesheets;
  const nextDisabled = tab === 'my' && !weekCompleteForNext;

  return (
    <Box>
      <PageHeader
        title="Timesheet Management (Project Manager)"
        subtitle="Log time for today and approve team timesheets. Unfilled previous dates can still be edited."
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
              {formatWeekRangeLabel(weekMonday)}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<ArrowBackOutlined />} onClick={goPreviousWeek}>
              Previous Week
            </Button>
            <Button
              variant="outlined"
              endIcon={<ArrowForwardOutlined />}
              onClick={goNextWeek}
              disabled={nextDisabled}
            >
              Next Week
            </Button>
          </Stack>
        </Stack>

        {tab === 'my' && !weekCompleteForNext ? (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            Next week unlocks when Mon–Sat are each APPROVED or covered by approved leave (Sunday
            is non-working).
          </Typography>
        ) : null}

        <Tabs
          value={tab}
          onChange={handleTabChange}
          sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="My Timesheet" value="my" />
          <Tab label="Team Timesheet" value="team" />
        </Tabs>

        {tab === 'my' ? (
          <>
            {loadingMy ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 900 }}>
                  <TableHead>
                    <TableRow
                      sx={{
                        bgcolor: 'rgba(13, 71, 161, 0.08)',
                        '& th': { fontWeight: 700, whiteSpace: 'nowrap' },
                      }}
                    >
                      <TableCell>Day</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Project</TableCell>
                      <TableCell>Login</TableCell>
                      <TableCell>Logout</TableCell>
                      <TableCell align="right">Hours</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {weekRows.map((day) => {
                      const draft = drafts[day.isoDate] ?? emptyDraft();
                      const leave = approvedLeaveOnDate(leaves, day.isoDate);
                      const onLeave = Boolean(leave);
                      const leaveType = leave?.leaveType || leave?.type || '';
                      const editable = isDayEditable(day.isoDate, day.isNonWorking);
                      const tone = resolveRowTone({
                        isNonWorking: day.isNonWorking,
                        status: draft.status,
                        onLeave,
                        isToday: day.isoDate === todayIso,
                      });
                      const statusUpper = draft.status.toUpperCase();
                      const hours = day.isNonWorking
                        ? 0
                        : hoursBetween(draft.login, draft.logout) ??
                          (draft.hours > 0 ? draft.hours : 0);

                      let statusNode: ReactNode;
                      if (onLeave) {
                        statusNode = (
                          <Stack spacing={0.25}>
                            <StatusChip value="LEAVE" />
                            {leaveType ? (
                              <Typography variant="caption" color="text.secondary">
                                {leaveType}
                              </Typography>
                            ) : null}
                          </Stack>
                        );
                      } else if (day.isNonWorking) {
                        statusNode = (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontWeight: 600 }}
                          >
                            Non Working Day
                          </Typography>
                        );
                      } else if (statusUpper === 'PENDING' || statusUpper === 'SUBMITTED') {
                        statusNode = <StatusChip value="PENDING APPROVAL" />;
                      } else if (statusUpper === 'APPROVED') {
                        statusNode = <StatusChip value="APPROVED" />;
                      } else if (statusUpper === 'REJECTED') {
                        statusNode = <StatusChip value="REJECTED" />;
                      } else if (statusUpper === 'DRAFT') {
                        statusNode = <StatusChip value="DRAFT" />;
                      } else {
                        statusNode = (
                          <Typography variant="caption" color="text.secondary">
                            —
                          </Typography>
                        );
                      }

                      return (
                        <TableRow
                          key={day.isoDate}
                          sx={{
                            bgcolor: ROW_BG[tone],
                            outline:
                              day.isoDate === todayIso
                                ? '1px solid rgba(25, 118, 210, 0.35)'
                                : 'none',
                            outlineOffset: -1,
                          }}
                        >
                          <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                            {day.dayName}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            {formatDisplayDate(day.isoDate)}
                          </TableCell>
                          <TableCell sx={{ minWidth: 150 }}>
                            {!editable ? (
                              <Typography variant="body2">
                                {onLeave || day.isNonWorking ? '—' : draft.project || '—'}
                              </Typography>
                            ) : (
                              <TextField
                                size="small"
                                fullWidth
                                label="Project"
                                value={draft.project}
                                onChange={(event) =>
                                  updateDraft(day.isoDate, { project: event.target.value })
                                }
                                placeholder="Enter project name"
                              />
                            )}
                          </TableCell>
                          <TableCell sx={{ minWidth: 120 }}>
                            {!editable ? (
                              <Typography variant="body2">
                                {draft.login ? formatAmPm(draft.login) : '—'}
                              </Typography>
                            ) : (
                              <TextField
                                type="time"
                                size="small"
                                fullWidth
                                value={draft.login}
                                onChange={(event) =>
                                  updateDraft(day.isoDate, { login: event.target.value })
                                }
                                slotProps={{ htmlInput: { step: 60 } }}
                              />
                            )}
                          </TableCell>
                          <TableCell sx={{ minWidth: 120 }}>
                            {!editable ? (
                              <Typography variant="body2">
                                {draft.logout ? formatAmPm(draft.logout) : '—'}
                              </Typography>
                            ) : (
                              <TextField
                                type="time"
                                size="small"
                                fullWidth
                                value={draft.logout}
                                onChange={(event) =>
                                  updateDraft(day.isoDate, { logout: event.target.value })
                                }
                                slotProps={{ htmlInput: { step: 60 } }}
                              />
                            )}
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            {hours.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                              {statusNode}
                              {editable && (draft.project || draft.login || draft.timesheetId) ? (
                                <Button
                                  size="small"
                                  color="error"
                                  disabled={saving}
                                  onClick={() => void handleDeleteDay(day.isoDate)}
                                >
                                  Clear
                                </Button>
                              ) : null}
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            <Stack direction="row" sx={{ mt: 2.5, justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                size="large"
                disabled={saving || loadingMy}
                onClick={() => void submitMyTimesheetWeek()}
              >
                {saving ? 'Submitting…' : 'Submit My Timesheet'}
              </Button>
            </Stack>

            <Stack
              direction="row"
              useFlexGap
              spacing={2}
              sx={{
                mt: 2,
                pt: 2,
                borderTop: '1px solid',
                borderColor: 'divider',
                flexWrap: 'wrap',
              }}
            >
              <LegendDot color="#9e9e9e" label="Non Working Day" />
              <LegendDot color="#ef6c00" label="Pending Approval" />
              <LegendDot color="#2e7d32" label="Approved" />
              <LegendDot color="#c62828" label="Leave" />
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              You can log or update today and any previous date that is not yet filled. Submitted and
              approved days stay read-only. Future days unlock when that day arrives. Holiday /
              festival rows require a holiday API (not available yet). You can only submit your own
              timesheet — never on behalf of another employee.
            </Typography>
          </>
        ) : (
          <>
            {loadingTeam ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 860 }}>
                  <TableHead>
                    <TableRow
                      sx={{
                        bgcolor: 'rgba(13, 71, 161, 0.08)',
                        '& th': { fontWeight: 700, whiteSpace: 'nowrap' },
                      }}
                    >
                      <TableCell>Employee</TableCell>
                      <TableCell>Project</TableCell>
                      <TableCell align="right">Total Hours</TableCell>
                      <TableCell sx={{ minWidth: 160 }}>Days Submitted</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {teamRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                            No team timesheets in scope for this week.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      teamRows.map((row) => {
                        const chip = TEAM_STATUS_CHIP[row.status];
                        const progress =
                          row.expectedWorkingDays > 0
                            ? Math.min(
                                100,
                                (row.daysSubmitted / row.expectedWorkingDays) * 100,
                              )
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
                                  sx={{ height: 8, borderRadius: 1, bgcolor: 'rgba(0,0,0,0.06)' }}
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
                              <Chip
                                size="small"
                                label={chip.label}
                                color={chip.color}
                                variant="outlined"
                              />
                            </TableCell>
                            <TableCell align="right">
                              <Stack
                                direction="row"
                                spacing={1}
                                sx={{ justifyContent: 'flex-end' }}
                              >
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
              useFlexGap
              spacing={2}
              sx={{
                mt: 2.5,
                pt: 2,
                borderTop: '1px solid',
                borderColor: 'divider',
                flexWrap: 'wrap',
              }}
            >
              <LegendDot color="#ef6c00" label="Pending Approval" />
              <LegendDot color="#2e7d32" label="Approved" />
              <LegendDot color="#c62828" label="Reverted" />
              <LegendDot color="#9e9e9e" label="Incomplete" />
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Team list uses existing Project Manager scope (own + Employee-role timesheets) and
              existing week approve/revert APIs. Your own timesheet is approved by Admin / Super
              Admin.
            </Typography>
          </>
        )}
      </Paper>
    </Box>
  );
}
