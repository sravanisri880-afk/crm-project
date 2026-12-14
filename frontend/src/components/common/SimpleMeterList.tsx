import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface MeterRow {
  label: string;
  value: number;
}

interface SimpleMeterListProps {
  title: string;
  rows: MeterRow[];
}

export function SimpleMeterList({ title, rows }: SimpleMeterListProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {title}
      </Typography>
      <Stack spacing={2}>
        {rows.map((row) => (
          <div key={row.label}>
            <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
              <Typography variant="body2">{row.label}</Typography>
              <Typography variant="body2" color="text.secondary">
                {row.value}%
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={Math.min(100, Math.max(0, row.value))}
              sx={{ mt: 0.75, height: 8, borderRadius: 99 }}
            />
          </div>
        ))}
      </Stack>
    </Paper>
  );
}
