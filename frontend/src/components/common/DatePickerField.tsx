import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Popover from '@mui/material/Popover';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMemo, useState, type ChangeEvent, type MouseEvent } from 'react';
import { parseIsoDate, toIsoDate, todayIsoDate } from '../../utils/dateFields';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const selectSx = {
  height: 40,
  borderRadius: 1,
  border: '1px solid',
  borderColor: 'divider',
  px: 1,
  bgcolor: 'background.paper',
  color: 'text.primary',
  fontFamily: 'inherit',
  fontSize: 14,
} as const;

interface DatePickerFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  margin?: 'none' | 'dense' | 'normal';
}

function yearOptions(viewYear: number): number[] {
  const current = new Date().getFullYear();
  const start = Math.min(current - 30, viewYear - 5);
  const end = Math.max(current + 20, viewYear + 5);
  const years: number[] = [];
  for (let year = start; year <= end; year += 1) {
    years.push(year);
  }
  return years;
}

function buildCalendarCells(year: number, monthIndex: number): Array<number | null> {
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= days; day += 1) {
    cells.push(day);
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

export function DatePickerField({
  label,
  value,
  onChange,
  required,
  disabled,
  fullWidth,
  margin,
}: DatePickerFieldProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const selected = parseIsoDate(value);
  const [viewYear, setViewYear] = useState(() => selected?.getFullYear() ?? new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => selected?.getMonth() ?? new Date().getMonth());

  const open = Boolean(anchorEl);
  const cells = useMemo(() => buildCalendarCells(viewYear, viewMonth), [viewMonth, viewYear]);
  const years = useMemo(() => yearOptions(viewYear), [viewYear]);
  const today = todayIsoDate();

  function openPicker(event: MouseEvent<HTMLElement>) {
    const next = parseIsoDate(value);
    setViewYear(next?.getFullYear() ?? new Date().getFullYear());
    setViewMonth(next?.getMonth() ?? new Date().getMonth());
    setAnchorEl(event.currentTarget);
  }

  function closePicker() {
    setAnchorEl(null);
  }

  function shiftMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  function selectDay(day: number) {
    onChange(toIsoDate(viewYear, viewMonth, day));
    closePicker();
  }

  const selectedIso = selected ? toIsoDate(selected.getFullYear(), selected.getMonth(), selected.getDate()) : '';

  return (
    <>
      <TextField
        label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="YYYY-MM-DD"
        fullWidth={fullWidth}
        margin={margin}
        required={required}
        disabled={disabled}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <IconButton
                  type="button"
                  aria-label={`Open calendar for ${label}`}
                  onClick={openPicker}
                  disabled={disabled}
                  edge="start"
                  size="small"
                >
                  <CalendarMonthOutlined fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={closePicker}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        disableAutoFocus
        disableEnforceFocus
        sx={{ zIndex: (theme) => theme.zIndex.modal + 2 }}
      >
        <Box sx={{ p: 2, width: 320 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <IconButton
              type="button"
              aria-label="Previous month"
              onClick={() => shiftMonth(-1)}
              size="small"
            >
              <ChevronLeft />
            </IconButton>
            <Box
              component="select"
              aria-label="Month"
              value={viewMonth}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                setViewMonth(Number(event.target.value))
              }
              sx={{ ...selectSx, flex: 1, minWidth: 0 }}
            >
              {MONTHS.map((month, index) => (
                <option key={month} value={index}>
                  {month}
                </option>
              ))}
            </Box>
            <Box
              component="select"
              aria-label="Year"
              value={viewYear}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                setViewYear(Number(event.target.value))
              }
              sx={{ ...selectSx, width: 92 }}
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </Box>
            <IconButton
              type="button"
              aria-label="Next month"
              onClick={() => shiftMonth(1)}
              size="small"
            >
              <ChevronRight />
            </IconButton>
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: 0.25,
              mb: 1,
            }}
          >
            {WEEKDAYS.map((day) => (
              <Typography
                key={day}
                variant="caption"
                color="text.secondary"
                sx={{ textAlign: 'center', fontWeight: 600, py: 0.5 }}
              >
                {day}
              </Typography>
            ))}
            {cells.map((day, index) => {
              if (day === null) {
                return <Box key={`empty-${index}`} sx={{ height: 36 }} />;
              }
              const iso = toIsoDate(viewYear, viewMonth, day);
              const isSelected = iso === selectedIso;
              const isToday = iso === today;
              return (
                <Button
                  key={iso}
                  type="button"
                  size="small"
                  variant={isSelected ? 'contained' : 'text'}
                  onClick={() => selectDay(day)}
                  sx={{
                    minWidth: 0,
                    height: 36,
                    borderRadius: '50%',
                    px: 0,
                    fontWeight: isToday || isSelected ? 700 : 500,
                    outline: isToday && !isSelected ? '1px solid' : 'none',
                    outlineColor: 'primary.main',
                  }}
                >
                  {day}
                </Button>
              );
            })}
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="button"
              size="small"
              onClick={() => {
                onChange('');
                closePicker();
              }}
            >
              Clear
            </Button>
            <Button
              type="button"
              size="small"
              onClick={() => {
                const now = new Date();
                setViewYear(now.getFullYear());
                setViewMonth(now.getMonth());
                onChange(today);
                closePicker();
              }}
            >
              Today
            </Button>
          </Box>
        </Box>
      </Popover>
    </>
  );
}
