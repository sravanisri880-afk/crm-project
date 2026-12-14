import Box from '@mui/material/Box';
import ListItemIcon from '@mui/material/ListItemIcon';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import { createElement, type ComponentType } from 'react';
import { GROUP_COLORS, GROUP_ICONS, iconForPath } from '../../constants/moduleIcons';
import type { NavIconKey } from '../../constants/navigation';

interface ColoredNavIconProps {
  iconKey: NavIconKey;
  selected?: boolean;
  fontSize?: SvgIconProps['fontSize'];
}

export function ColoredGroupIcon({ iconKey, selected, fontSize = 'small' }: ColoredNavIconProps) {
  const Icon = GROUP_ICONS[iconKey];
  const color = GROUP_COLORS[iconKey];
  return (
    <Box
      sx={{
        width: 30,
        height: 30,
        borderRadius: 1.5,
        display: 'grid',
        placeItems: 'center',
        bgcolor: selected ? `${color}33` : `${color}1f`,
        color,
        border: `1px solid ${color}55`,
      }}
    >
      <Icon fontSize={fontSize} />
    </Box>
  );
}

interface RouteNavIconProps {
  path: string;
  selected?: boolean;
}

export function RouteNavIcon({ path, selected }: RouteNavIconProps) {
  return (
    <ListItemIcon
      sx={{ minWidth: 32, color: selected ? 'primary.light' : 'rgba(255,255,255,0.72)' }}
    >
      {createElement(iconForPath(path), { fontSize: 'small' })}
    </ListItemIcon>
  );
}

interface ModuleGlyphProps {
  icon: ComponentType<SvgIconProps>;
  color?: string;
  size?: number;
}

export function ModuleGlyph({ icon: Icon, color = '#1565c0', size = 40 }: ModuleGlyphProps) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: 2,
        display: 'grid',
        placeItems: 'center',
        bgcolor: `${color}14`,
        color,
        border: `1px solid ${color}33`,
        flexShrink: 0,
      }}
    >
      <Icon fontSize={size > 36 ? 'medium' : 'small'} />
    </Box>
  );
}
