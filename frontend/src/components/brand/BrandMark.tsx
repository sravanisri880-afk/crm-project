import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';
import { ORG_LOGO_Q, ORG_NAME, ORG_SHORT_NAME, ORG_TAGLINE } from '../../constants/brand';
import { ROUTES } from '../../constants/routes';

interface BrandMarkProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  to?: string;
}

export function BrandMark({ variant = 'dark', compact = false, to = ROUTES.HOME }: BrandMarkProps) {
  const light = variant === 'light';
  const size = compact ? 36 : 44;

  return (
    <Box
      component={RouterLink}
      to={to}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        textDecoration: 'none',
        color: 'inherit',
        minWidth: 0,
      }}
    >
      <Box
        component="img"
        src={ORG_LOGO_Q}
        alt={ORG_NAME}
        sx={{
          width: size,
          height: size,
          borderRadius: 1.25,
          objectFit: 'cover',
          flexShrink: 0,
          bgcolor: '#000',
          border: light ? '1px solid rgba(255,255,255,0.16)' : '1px solid rgba(15,23,42,0.12)',
        }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontWeight: 700,
            letterSpacing: '-0.03em',
            lineHeight: 1.15,
            color: light ? '#fff' : 'text.primary',
            fontSize: compact ? 13 : 14,
          }}
        >
          {compact ? ORG_SHORT_NAME : ORG_NAME}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            color: light ? 'rgba(232,238,245,0.62)' : 'text.secondary',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            fontSize: 10,
            lineHeight: 1.3,
          }}
        >
          {ORG_TAGLINE}
        </Typography>
      </Box>
    </Box>
  );
}
