import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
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
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { StatusChip } from '../components/common/StatusChip';
import { MODULE_ICONS } from '../constants/moduleIcons';
import { AppRole } from '../constants/roles';
import { useAppSelector } from '../hooks/useStore';
import { getApiErrorMessage } from '../services/leadsApi';
import { listMyLeaveRequest } from '../services/myLeaveApi';
import {
  approveMyTimesheetRequest,
  createMyTimesheetRequest,
  deleteMyTimesheetRequest,
  listMyTimesheetsRequest,
  submitMyTimesheetRequest,
  revertMyTimesheetRequest,
  updateMyTimesheetRequest,
} from '../services/myTimesheetsApi';
import type { MyLeaveListItem } from '../types/myLeave';
import type { MyTimesheetListItem } from '../types/myTimesheet';
import {
  formatAmPm,
} from '../utils/timesheetTimeSlots';
import {
  addDays,
  hoursBetween,
  MONTH_OPTIONS,
  startOfWeekMonday,
  toIsoDateLocal,
  weekDaysFromMonday,
  weekIndexInMonth,
  weeksInMonth,
  yearOptions,
  isTimesheetDateWritable,
} from '../utils/timesheetWeek';

/**
 * Row color priority (highest first):
 * 1. Leave (APPROVED leave covers the day) — red
 * 2. Approved timesheet — green
 * 3. Pending approval (SUBMITTED) — orange
 * 4. Weekend / non-working (Sunday) — grey
 * 5. Default / draft / empty — none
 * Holiday/festival (blue) reserved until a holiday API exists.
 */
type RowTone = 'leave' | 'approved' | 'pending' | 'nonWorking' | 'festival' | 'today' | 'none';

const ROW_BG: Record<RowTone, string> = {
  leave: 'rgba(198, 40, 40, 0.10)',
  approved: 'rgba(46, 125, 50, 0.12)',
  pending: 'rgba(239, 108, 0, 0.12)',
  nonWorking: 'rgba(97, 97, 97, 0.12)',
  festival: 'rgba(25, 118, 210, 0.12)',
  today: 'rgba(25, 118, 210, 0.06)',
  none: 'transparent',
};

const TIMESHEET_DRAFT_PREFIX = 'crm.timesheetDraft.';

function timesheetDraftStorageKey(isoDate: string): string {
  return `${TIMESHEET_DRAFT_PREFIX}${isoDate}`;
}

function readTimesheetDraft(isoDate: string): Partial<DayDraft> | null {
  try {
    const value = window.localStorage.getItem(timesheetDraftStorageKey(isoDate));
    return value ? (JSON.parse(value) as Partial<DayDraft>) : null;
  } catch (error) {
    console.warn('Could not read the saved timesheet draft.', error);
    return null;
  }
}

function saveTimesheetDraft(
  isoDate: string,
  draft: Partial<Pick<DayDraft, 'project' | 'login' | 'logout'>>,
): void {
  try {
    window.localStorage.setItem(
      timesheetDraftStorageKey(isoDate),
      JSON.stringify({
        project: draft.project ?? '',
        login: draft.login ?? '',
        logout: draft.logout ?? '',
      }),
    );
  } catch (error) {
    console.warn('Could not save the timesheet draft.', error);
  }
}

function removeTimesheetDraft(isoDate: string): void {
  window.localStorage.removeItem(timesheetDraftStorageKey(isoDate));
}

const LEGEND = [
  { color: '#9e9e9e', label: 'Non Working Day (Sat / Sun)' },
  { color: '#ef6c00', label: 'Pending Approval' },
  { color: '#2e7d32', label: 'Approved' },
  { color: '#1976d2', label: 'Festival / Holiday' },
  { color: '#c62828', label: 'Leave' },
] as const;

interface DayDraft {
  project: string;
  login: string;
  logout: string;
  timesheetId: string;
  status: string;
  hours: number;
  canApprove: boolean;
}

function emptyDraft(): DayDraft {
  return {
    project: '',
    login: '',
    logout: '',
    timesheetId: '',
    status: '',
    hours: 0,
    canApprove: false,
  };
}

function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatWeekRange(monday: Date): string {
  const sunday = addDays(monday, 6);
  return `${formatDisplayDate(toIsoDateLocal(monday))} – ${formatDisplayDate(toIsoDateLocal(sunday))}`;
}

function approvedLeaveOnDate(
  leaves: MyLeaveListItem[],
  isoDate: string,
): MyLeaveListItem | null {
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

function dayTypeLabel(args: {
  isNonWorking: boolean;
  onLeave: boolean;
  leaveType?: string;
}): string {
  if (args.onLeave) {
    return args.leaveType ? `Leave (${args.leaveType})` : 'Leave';
  }
  if (args.isNonWorking) {
    return 'Non Working Day';
  }
  return 'Working Day';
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

export function MyTimesheetsPage() {
  const authUser = useAppSelector((state) => state.auth.user);
  const authUserId = authUser?.id ?? '';
  const isApproverRole =
    authUser?.role === AppRole.SUPER_ADMIN ||
    authUser?.role === AppRole.ADMIN ||
    authUser?.role === AppRole.PROJECT_MANAGER ||
    authUser?.role === AppRole.SALES_MANAGER;
  const canUseDeleteApi =
    authUser?.role !== AppRole.EMPLOYEE && authUser?.role !== AppRole.SALES_EXECUTIVE;

  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [weekMonday, setWeekMonday] = useState(() => startOfWeekMonday(today));

  const [timesheets, setTimesheets] = useState<MyTimesheetListItem[]>([]);
  const [leaves, setLeaves] = useState<MyLeaveListItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, DayDraft>>({});
  const [loading, setLoading] = useState(true);
  const [savingDate, setSavingDate] = useState<string | null>(null);
  const submittingDatesRef = useRef(new Set<string>());
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const monthWeeks = useMemo(() => weeksInMonth(year, month), [year, month]);
  const selectedWeekIndex = useMemo(
    () => weekIndexInMonth(year, month, weekMonday),
    [year, month, weekMonday],
  );
  const weekRows = useMemo(() => weekDaysFromMonday(weekMonday), [weekMonday]);
  const todayIso = toIsoDateLocal(today);
  const currentWeekMondayIso = toIsoDateLocal(startOfWeekMonday(today));
  const selectedWeekIsCurrent = toIsoDateLocal(weekMonday) === currentWeekMondayIso;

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

  const pendingApprovals = useMemo(
    () => timesheets.filter((row) => row.canApprove),
    [timesheets],
  );

  const weekCompleteForNext = useMemo(() => {
    return weekRows.every((row) =>
      daySatisfiesNextLock(row.isoDate, row.isNonWorking, timesheetByDate, leaves),
    );
  }, [weekRows, timesheetByDate, leaves]);

  const canGoNext = weekCompleteForNext;

  const totalHours = useMemo(() => {
    let sum = 0;
    for (const day of weekRows) {
      if (day.isNonWorking) {
        continue;
      }
      if (approvedLeaveOnDate(leaves, day.isoDate)) {
        continue;
      }
      const draft = drafts[day.isoDate];
      if (!draft) {
        continue;
      }
      const computed = hoursBetween(draft.login, draft.logout);
      const hours = computed ?? (draft.hours > 0 ? draft.hours : 0);
      sum += hours;
    }
    return Math.round(sum * 100) / 100;
  }, [weekRows, drafts, leaves]);

  const syncDraftsFromData = useCallback(
    (byDate: Map<string, MyTimesheetListItem>, days: ReturnType<typeof weekDaysFromMonday>) => {
      const next: Record<string, DayDraft> = {};
      for (const day of days) {
        const sheet = byDate.get(day.isoDate);
        if (sheet) {
          next[day.isoDate] = {
            project: sheet.project,
            login: sheet.login,
            logout: sheet.logout,
            timesheetId: sheet.id,
            status: sheet.status,
            hours: sheet.hours,
            canApprove: sheet.canApprove,
          };
        } else {
          const savedDraft = readTimesheetDraft(day.isoDate);
          next[day.isoDate] = {
            ...emptyDraft(),
            project: savedDraft?.project ?? '',
            login: savedDraft?.login ?? '',
            logout: savedDraft?.logout ?? '',
          };
        }
      }
      setDrafts(next);
    },
    [],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Temporary: backend max limit=100; preferred API is from/to date range (not available yet).
      const [sheetResult, leaveResult] = await Promise.all([
        listMyTimesheetsRequest({ limit: 100, page: 1 }),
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
      syncDraftsFromData(byDate, weekDaysFromMonday(weekMonday));
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not load timesheets'));
    } finally {
      setLoading(false);
    }
  }, [authUserId, syncDraftsFromData, weekMonday]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    syncDraftsFromData(timesheetByDate, weekRows);
  }, [timesheetByDate, weekRows, syncDraftsFromData]);

  function selectMonthYear(nextYear: number, nextMonth: number) {
    setYear(nextYear);
    setMonth(nextMonth);
    const weeks = weeksInMonth(nextYear, nextMonth);
    const now = new Date();
    if (nextYear === now.getFullYear() && nextMonth === now.getMonth()) {
      const thisMonday = startOfWeekMonday(now);
      const match = weeks.find((w) => toIsoDateLocal(w) === toIsoDateLocal(thisMonday));
      setWeekMonday(match ?? weeks[0]);
      return;
    }
    setWeekMonday(weeks[0]);
  }

  function goPreviousWeek() {
    const prev = addDays(weekMonday, -7);
    setWeekMonday(prev);
    setYear(prev.getFullYear());
    setMonth(prev.getMonth());
  }

  function goNextWeek() {
    if (!canGoNext) {
      return;
    }
    const next = addDays(weekMonday, 7);
    setWeekMonday(next);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
  }

  function goToCurrentWeek() {
    const monday = startOfWeekMonday(new Date());
    setWeekMonday(monday);
    setYear(monday.getFullYear());
    setMonth(monday.getMonth());
  }

  function updateDraft(isoDate: string, patch: Partial<DayDraft>) {
    setDrafts((current) => {
      const prev = current[isoDate] ?? emptyDraft();
      const merged = { ...prev, ...patch };
      const computed = hoursBetween(merged.login, merged.logout);
      merged.hours = computed ?? 0;
      return { ...current, [isoDate]: merged };
    });
  }

  function persistDraft(isoDate: string, patch: Partial<DayDraft>): DayDraft {
    const saved = readTimesheetDraft(isoDate) ?? {};
    const draft = {
      ...emptyDraft(),
      ...saved,
      ...patch,
    };
    saveTimesheetDraft(isoDate, {
      project: draft.project,
      login: draft.login,
      logout: draft.logout,
    });
    return draft;
  }

  async function submitDay(isoDate: string, draftOverride?: DayDraft) {
    if (submittingDatesRef.current.has(isoDate)) {
      return;
    }

    const draft = draftOverride ?? drafts[isoDate];
    if (!draft?.project || !draft.login || !draft.logout) {
      setError('Project, login, and logout are required to submit.');
      return;
    }
    if (draft.logout <= draft.login) {
      setError('Logout must be after login.');
      return;
    }

    if (!isTimesheetDateWritable(isoDate, todayIso)) {
      setError('Timesheet date cannot be in the future.');
      return;
    }

    submittingDatesRef.current.add(isoDate);
    setSavingDate(isoDate);
    setError(null);
    setInfo(null);
    const payload = {
      project: draft.project,
      date: isoDate,
      login: draft.login,
      logout: draft.logout,
    };

    try {
      const status = draft.status.toUpperCase();
      let timesheetId = draft.timesheetId;
      if (timesheetId && status === 'DRAFT') {
        const updated = await updateMyTimesheetRequest(timesheetId, payload);
        timesheetId = updated.id;
      } else if (!draft.timesheetId || status === '') {
        const created = await createMyTimesheetRequest(payload);
        timesheetId = created.id;
      } else {
        setError('Only draft or empty days can be submitted from this grid.');
        return;
      }
      await submitMyTimesheetRequest(timesheetId);
      removeTimesheetDraft(isoDate);
      setInfo(`Timesheet for ${formatDisplayDate(isoDate)} submitted for approval.`);
      await loadData();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not save timesheet'));
    } finally {
      submittingDatesRef.current.delete(isoDate);
      setSavingDate(null);
    }
  }

  async function handleDeleteDay(isoDate: string) {
    const draft = drafts[isoDate];
    if (!draft) {
      return;
    }

    setSavingDate(isoDate);
    setError(null);
    setInfo(null);

    try {
      const status = draft.status.toUpperCase();
      if (draft.timesheetId && (status === 'DRAFT' || status === 'REJECTED')) {
        if (!canUseDeleteApi) {
          setError(
            'Saved drafts cannot be deleted for your role with the current API. Clear fields are only available before save, or ask an admin to remove the draft.',
          );
          return;
        }
        await deleteMyTimesheetRequest(draft.timesheetId);
        setInfo(`Timesheet for ${formatDisplayDate(isoDate)} deleted.`);
        await loadData();
        return;
      }

      if (!draft.timesheetId) {
        setDrafts((current) => ({ ...current, [isoDate]: emptyDraft() }));
        setInfo(`Entry cleared for ${formatDisplayDate(isoDate)}.`);
        return;
      }

      setError('Only draft or unsaved entries can be deleted from this grid.');
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not delete timesheet'));
    } finally {
      setSavingDate(null);
    }
  }

  async function handleApprove(id: string) {
    setError(null);
    try {
      await approveMyTimesheetRequest(id);
      setInfo('Timesheet approved.');
      await loadData();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not approve timesheet'));
    }
  }

  async function handleRevert(id: string) {
    setError(null);
    try {
      await revertMyTimesheetRequest(id);
      setInfo('Timesheet reverted.');
      await loadData();
    } catch (caught: unknown) {
      setError(getApiErrorMessage(caught, 'Could not revert timesheet'));
    }
  }

  const ModuleIcon = MODULE_ICONS.myTimesheets;

  return (
    <Box>
      <PageHeader
        title="My Timesheet"
        subtitle="Log time for today. Unfilled previous dates can still be edited."
        icon={ModuleIcon}
        iconColor="#0d47a1"
        actions={
          <Stack direction="row" spacing={1.5} sx={{ minWidth: { sm: 320 } }}>
            <TextField
              select
              size="small"
              label="Month"
              value={month}
              onChange={(event) => selectMonthYear(year, Number(event.target.value))}
              sx={{ minWidth: 140 }}
            >
              {MONTH_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label="Year"
              value={year}
              onChange={(event) => selectMonthYear(Number(event.target.value), month)}
              sx={{ minWidth: 100 }}
            >
              {yearOptions(today.getFullYear()).map((y) => (
                <MenuItem key={y} value={y}>
                  {y}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        }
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

      <Stack
        direction="row"
        useFlexGap
        spacing={1.5}
        sx={{ mb: 2, flexWrap: 'wrap' }}
      >
        {monthWeeks.map((monday, index) => {
          const active = toIsoDateLocal(monday) === toIsoDateLocal(weekMonday);
          return (
            <Card
              key={toIsoDateLocal(monday)}
              variant="outlined"
              sx={{
                minWidth: 118,
                borderColor: active ? 'primary.main' : 'divider',
                bgcolor: active ? 'rgba(13, 71, 161, 0.08)' : 'background.paper',
                boxShadow: active ? '0 2px 8px rgba(13, 71, 161, 0.18)' : 'none',
              }}
            >
              <CardActionArea onClick={() => setWeekMonday(monday)}>
                <CardContent sx={{ py: 1.25, px: 1.5, '&:last-child': { pb: 1.25 } }}>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 700 }}
                    color={active ? 'primary.main' : 'text.primary'}
                  >
                    Week {index + 1}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.3 }}>
                    {formatWeekRange(monday)}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          );
        })}
        <Card
          variant="outlined"
          sx={{
            minWidth: 140,
            borderColor: selectedWeekIsCurrent ? 'success.main' : 'divider',
            bgcolor: selectedWeekIsCurrent ? 'rgba(46, 125, 50, 0.10)' : 'background.paper',
            boxShadow: selectedWeekIsCurrent ? '0 2px 8px rgba(46, 125, 50, 0.16)' : 'none',
          }}
        >
          <CardActionArea onClick={goToCurrentWeek}>
            <CardContent sx={{ py: 1.25, px: 1.5, '&:last-child': { pb: 1.25 } }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700 }}
                color={selectedWeekIsCurrent ? 'success.main' : 'text.primary'}
              >
                Current Week
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.3 }}>
                {formatWeekRange(startOfWeekMonday(today))}
              </Typography>
            </CardContent>
          </CardActionArea>
        </Card>
      </Stack>

      <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2.5 }, mb: 2, borderRadius: 2 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          sx={{
            mb: 2,
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
          }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              {MONTH_OPTIONS[month]?.label} {year} · Week {selectedWeekIndex + 1}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formatWeekRange(weekMonday)}
              {selectedWeekIsCurrent ? ' · Current week' : ''}
            </Typography>
          </Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }} color="primary.main">
            Total Hours: {totalHours.toFixed(2)}
          </Typography>
        </Stack>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 980 }}>
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: 'rgba(13, 71, 161, 0.08)',
                    '& th': { fontWeight: 700, whiteSpace: 'nowrap' },
                  }}
                >
                  <TableCell>Day</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Project</TableCell>
                  <TableCell>Login</TableCell>
                  <TableCell>Logout</TableCell>
                  <TableCell align="right">Hours</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {weekRows.map((day) => {
                  const draft = drafts[day.isoDate] ?? emptyDraft();
                  const leave = approvedLeaveOnDate(leaves, day.isoDate);
                  const onLeave = Boolean(leave);
                  const leaveType = leave?.leaveType || leave?.type || '';
                  const tone = resolveRowTone({
                    isNonWorking: day.isNonWorking,
                    status: draft.status,
                    onLeave,
                    isToday: day.isoDate === todayIso,
                  });
                  const statusUpper = draft.status.toUpperCase();
                  const locked =
                    onLeave ||
                    statusUpper === 'SUBMITTED' ||
                    statusUpper === 'APPROVED' ||
                    day.isNonWorking ||
                    !isTimesheetDateWritable(day.isoDate, todayIso);
                  const canSubmit =
                    !locked &&
                    Boolean(draft.login && draft.logout) &&
                    draft.logout > draft.login;
                  const canDeleteRow =
                    !locked &&
                    (Boolean(draft.project || draft.login || draft.logout) ||
                      (Boolean(draft.timesheetId) && statusUpper === 'DRAFT'));
                  const computedHours = day.isNonWorking
                    ? 0
                    : hoursBetween(draft.login, draft.logout) ??
                      (draft.hours > 0 ? draft.hours : 0);
                  const typeLabel = dayTypeLabel({
                    isNonWorking: day.isNonWorking,
                    onLeave,
                    leaveType,
                  });

                  let statusNode: ReactNode;
                  if (onLeave) {
                    statusNode = <StatusChip value="LEAVE" />;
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
                      hover={!locked}
                      sx={{
                        bgcolor: ROW_BG[tone],
                        outline:
                          day.isoDate === todayIso ? '1px solid rgba(25, 118, 210, 0.35)' : 'none',
                        outlineOffset: -1,
                      }}
                    >
                      <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {day.dayName}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {formatDisplayDate(day.isoDate)}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2">{typeLabel}</Typography>
                      </TableCell>
                      <TableCell sx={{ minWidth: 150 }}>
                        {locked ? (
                          <Typography variant="body2">{draft.project || '—'}</Typography>
                        ) : (
                          <TextField
                            size="small"
                            fullWidth
                            label="Project"
                            value={draft.project}
                            onChange={(event) => {
                              const project = event.target.value;
                              updateDraft(day.isoDate, { project });
                              persistDraft(day.isoDate, { project });
                            }}
                            placeholder="Enter project name"
                          />
                        )}
                      </TableCell>
                      <TableCell sx={{ minWidth: 120 }}>
                        {locked ? (
                          <Typography variant="body2">
                            {draft.login ? formatAmPm(draft.login) : '—'}
                          </Typography>
                        ) : (
                          <TextField
                            type="time"
                            size="small"
                            fullWidth
                            value={draft.login}
                            onChange={(event) => {
                              const login = event.target.value;
                              updateDraft(day.isoDate, { login });
                              persistDraft(day.isoDate, { login });
                            }}
                            slotProps={{ htmlInput: { step: 60 } }}
                          />
                        )}
                      </TableCell>
                      <TableCell sx={{ minWidth: 120 }}>
                        {locked ? (
                          <Typography variant="body2">
                            {draft.logout ? formatAmPm(draft.logout) : '—'}
                          </Typography>
                        ) : (
                          <TextField
                            type="time"
                            size="small"
                            fullWidth
                            value={draft.logout}
                            onChange={(event) => {
                              const logout = event.target.value;
                              persistDraft(day.isoDate, { logout });
                              updateDraft(day.isoDate, { logout });
                            }}
                            slotProps={{ htmlInput: { step: 60 } }}
                          />
                        )}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        {day.isNonWorking
                          ? '0.00'
                          : computedHours > 0
                            ? computedHours.toFixed(2)
                            : '0.00'}
                      </TableCell>
                      <TableCell sx={{ minWidth: 220 }}>
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                        >
                          {statusNode}
                          {!locked ? (
                            <Button
                              size="small"
                              variant="contained"
                              color="primary"
                              disabled={!canSubmit || savingDate === day.isoDate}
                              onClick={() => void submitDay(day.isoDate)}
                            >
                              {savingDate === day.isoDate ? '…' : 'Submit'}
                            </Button>
                          ) : null}
                        </Stack>
                      </TableCell>
                      <TableCell align="right" sx={{ minWidth: 180 }}>
                        {locked ? (
                          <Typography variant="caption" color="text.secondary">
                            —
                          </Typography>
                        ) : (
                          <Stack
                            direction="row"
                            spacing={1}
                            sx={{ justifyContent: 'flex-end' }}
                          >
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              disabled={!canDeleteRow || savingDate === day.isoDate}
                              onClick={() => void handleDeleteDay(day.isoDate)}
                            >
                              Delete
                            </Button>
                          </Stack>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ mt: 2.5, justifyContent: 'space-between', alignItems: 'center' }}
        >
          <Button
            variant="outlined"
            startIcon={<ArrowBackOutlined />}
            onClick={goPreviousWeek}
          >
            Previous Week
          </Button>
          <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center', px: 2 }}>
            {canGoNext
              ? 'Week complete — you can move to the next week.'
              : 'Next week unlocks when Mon–Sat are each APPROVED or covered by approved leave (Sunday is non-working).'}
          </Typography>
          <Button
            variant="outlined"
            endIcon={<ArrowForwardOutlined />}
            onClick={goNextWeek}
            disabled={!canGoNext}
          >
            Next Week
          </Button>
        </Stack>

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
          {LEGEND.map((item) => (
            <LegendDot key={item.label} color={item.color} label={item.label} />
          ))}
        </Stack>

        <Alert severity="info" variant="outlined" sx={{ mt: 2 }}>
          You can log or update today and any previous date that is not yet filled. Submitted and
          approved days stay read-only. Future days unlock when that day arrives. Sunday is a
          non-working day (hours = 0). Saturday is a working day. Submit only after project, login,
          and logout are set. Next week stays locked until Mon–Sat are approved or covered by
          approved leave.
        </Alert>
      </Paper>

      {isApproverRole && pendingApprovals.length > 0 ? (
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 700 }}>
            Pending approvals
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Employee</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Project</TableCell>
                  <TableCell>Hours</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pendingApprovals.map((row) => (
                  <TableRow key={row.id} sx={{ bgcolor: ROW_BG.pending }}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.employee}</TableCell>
                    <TableCell>{row.date}</TableCell>
                    <TableCell>{row.project}</TableCell>
                    <TableCell>{row.hours}</TableCell>
                    <TableCell align="right">
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ justifyContent: 'flex-end' }}
                      >
                        <Button
                          size="small"
                          color="success"
                          variant="contained"
                          onClick={() => void handleApprove(row.id)}
                        >
                          Approve
                        </Button>
                        <Button
                          size="small"
                          color="warning"
                          variant="outlined"
                          onClick={() => void handleRevert(row.id)}
                        >
                          Revert
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      ) : null}
    </Box>
  );
}
