import Chip from '@mui/material/Chip';

const SUCCESS = new Set([
  'ACTIVE',
  'APPROVED',
  'PAID',
  'COMPLETED',
  'WON',
  'ACCEPTED',
  'PRESENT',
  'PUBLISHED',
  'GENERATED',
  'CONNECTED',
  'RESOLVED',
  'ASSIGNED',
]);

const WARNING = new Set([
  'PENDING',
  'PROCESSING',
  'ON_HOLD',
  'ON_LEAVE',
  'DRAFT',
  'EXPIRING',
  'SUBMITTED',
  'QUALIFIED',
  'CONTACTED',
  'SCHEDULED',
  'IN_PROGRESS',
]);

const ERROR = new Set([
  'LOST',
  'OVERDUE',
  'FAILED',
  'REJECTED',
  'EXPIRED',
  'INACTIVE',
  'DELAYED',
  'CANCELLED',
]);

function tone(value: string): 'success' | 'warning' | 'error' | 'info' | 'default' {
  const key = value.toUpperCase().replace(/\s+/g, '_');
  if (SUCCESS.has(key)) return 'success';
  if (WARNING.has(key)) return 'warning';
  if (ERROR.has(key)) return 'error';
  if (key === 'NEW' || key === 'OPEN' || key === 'HIGH' || key === 'URGENT') return 'info';
  return 'default';
}

interface StatusChipProps {
  value: string | number;
}

export function StatusChip({ value }: StatusChipProps) {
  const label = String(value).replaceAll('_', ' ');
  return <Chip size="small" color={tone(String(value))} label={label} variant="outlined" />;
}
