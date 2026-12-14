import TimelineOutlined from '@mui/icons-material/TimelineOutlined';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { PageHeader } from '../components/common/PageHeader';
import { GANTT_TASKS } from '../data/mockData';

const WEEKS = Array.from({ length: 12 }, (_, index) => index + 1);

export function GanttPage() {
  return (
    <Box>
      <PageHeader
        title="Gantt chart"
        subtitle="Twelve-week delivery view for active programmes."
        icon={TimelineOutlined}
        iconColor="#7c3aed"
      />
      <Paper variant="outlined" sx={{ overflowX: 'auto', p: 2 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '220px repeat(12, minmax(56px, 1fr))',
            minWidth: 900,
            columnGap: 0.5,
            rowGap: 1,
            alignItems: 'center',
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Task
          </Typography>
          {WEEKS.map((week) => (
            <Typography
              key={week}
              variant="caption"
              color="text.secondary"
              sx={{ textAlign: 'center' }}
            >
              W{week}
            </Typography>
          ))}
          {GANTT_TASKS.map((task) => (
            <Box key={task.id} sx={{ display: 'contents' }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {task.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {task.project}
                </Typography>
              </Box>
              {WEEKS.map((week) => {
                const active = week >= task.startWeek && week < task.startWeek + task.duration;
                return (
                  <Tooltip key={week} title={`${task.progress}% complete`}>
                    <Box
                      sx={{
                        height: 22,
                        borderRadius: 0.5,
                        bgcolor: active ? 'primary.main' : 'action.hover',
                        opacity: active ? 0.35 + task.progress / 150 : 1,
                      }}
                    />
                  </Tooltip>
                );
              })}
            </Box>
          ))}
        </Box>
      </Paper>
    </Box>
  );
}
