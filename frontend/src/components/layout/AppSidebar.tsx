import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { useMemo, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { NAVIGATION, navItemVisibleToRole } from '../../constants/navigation';
import { canAccessGroup, type AppRoleName, type NavGroupId } from '../../constants/roles';
import { BrandMark } from '../brand/BrandMark';
import { ColoredGroupIcon, RouteNavIcon } from '../common/ModuleIcons';

interface AppSidebarProps {
  role: AppRoleName;
  onNavigate?: () => void;
}

export function AppSidebar({ role, onNavigate }: AppSidebarProps) {
  const location = useLocation();
  const groups = useMemo(
    () =>
      NAVIGATION.filter((group) => canAccessGroup(role, group.id))
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => navItemVisibleToRole(item, role)),
        }))
        .filter((group) => group.items.length > 0),
    [role],
  );
  const [manualOpen, setManualOpen] = useState<Partial<Record<NavGroupId, boolean>>>({});

  return (
    <>
      <Box
        sx={{
          px: 2,
          pt: 2.25,
          pb: 2,
          mb: 0.5,
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <BrandMark variant="light" compact />
      </Box>
      <List dense sx={{ px: 1, pt: 1.5 }}>
        {groups.map((group) => {
          const active = group.items.some(
            (item) =>
              location.pathname === item.path || location.pathname.startsWith(`${item.path}/`),
          );
          const expanded = active || (manualOpen[group.id] ?? false);
          const single = group.items.length === 1;
          if (single) {
            const item = group.items[0];
            const selected = location.pathname === item.path;
            return (
              <ListItemButton
                key={group.id}
                component={RouterLink}
                to={item.path}
                selected={selected}
                onClick={onNavigate}
                sx={{ borderRadius: 1.5, mb: 0.5, py: 1 }}
              >
                <ListItemIcon sx={{ minWidth: 42 }}>
                  <ColoredGroupIcon iconKey={group.icon} selected={selected} />
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            );
          }
          return (
            <div key={group.id}>
              <ListItemButton
                onClick={() => setManualOpen((current) => ({ ...current, [group.id]: !expanded }))}
                sx={{ borderRadius: 1.5, mb: 0.25, py: 1 }}
              >
                <ListItemIcon sx={{ minWidth: 42 }}>
                  <ColoredGroupIcon iconKey={group.icon} selected={active} />
                </ListItemIcon>
                <ListItemText primary={group.label} />
                {expanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
              </ListItemButton>
              <Collapse in={expanded} timeout="auto" unmountOnExit>
                <List dense disablePadding>
                  {group.items.map((item) => {
                    const selected = location.pathname === item.path;
                    return (
                      <ListItemButton
                        key={item.path}
                        component={RouterLink}
                        to={item.path}
                        selected={selected}
                        onClick={onNavigate}
                        sx={{ pl: 2.5, borderRadius: 1, mb: 0.25 }}
                      >
                        <RouteNavIcon path={item.path} selected={selected} />
                        <ListItemText primary={item.label} />
                      </ListItemButton>
                    );
                  })}
                </List>
              </Collapse>
            </div>
          );
        })}
      </List>
    </>
  );
}
