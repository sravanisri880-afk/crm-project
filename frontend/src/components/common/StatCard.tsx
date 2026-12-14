import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import type { ComponentType } from 'react';
import { ModuleGlyph } from './ModuleIcons';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ComponentType<SvgIconProps>;
  color?: string;
}

export function StatCard({ label, value, hint, icon, color = '#1565c0' }: StatCardProps) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Box>
            <Typography variant="body2" color="text.secondary">
              {label}
            </Typography>
            <Typography variant="h5" sx={{ mt: 0.5 }}>
              {value}
            </Typography>
            {hint ? (
              <Typography variant="caption" color="text.secondary">
                {hint}
              </Typography>
            ) : null}
          </Box>
          {icon ? <ModuleGlyph icon={icon} color={color} size={44} /> : null}
        </Box>
      </CardContent>
    </Card>
  );
}
