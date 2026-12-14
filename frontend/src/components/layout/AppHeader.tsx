import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ORG_NAME } from '../../constants/brand';
import { ROUTES } from '../../constants/routes';
import { useAppDispatch, useAppSelector } from '../../hooks/useStore';
import { logoutUser } from '../../store/authSlice';
import { GlobalSearch } from './GlobalSearch';
import { NotificationMenu } from './NotificationMenu';

interface AppHeaderProps {
  onMenuClick?: () => void;
  title?: string;
}

export function AppHeader({ onMenuClick, title = ORG_NAME }: AppHeaderProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuEl, setMenuEl] = useState<HTMLElement | null>(null);
  const initials = user ? `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase() : 'U';

  async function handleLogout() {
    setMenuEl(null);
    await dispatch(logoutUser());
    void navigate(ROUTES.LOGIN, { replace: true });
  }

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        color="inherit"
        sx={{ borderBottom: 1, borderColor: 'divider', color: 'text.primary' }}
      >
        <Toolbar sx={{ gap: 1 }}>
          {onMenuClick ? (
            <IconButton
              edge="start"
              onClick={onMenuClick}
              sx={{ display: { md: 'none' } }}
              aria-label="Open menu"
            >
              <MenuIcon />
            </IconButton>
          ) : null}
          <Typography
            variant="subtitle1"
            sx={{ display: { xs: 'none', sm: 'block' }, mr: 1, fontWeight: 600 }}
          >
            {title}
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Tooltip title="Search">
            <IconButton onClick={() => setSearchOpen(true)} aria-label="Search">
              <SearchIcon />
            </IconButton>
          </Tooltip>
          <NotificationMenu />
          <Tooltip title={user?.email ?? 'Account'}>
            <IconButton onClick={(event) => setMenuEl(event.currentTarget)}>
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 14 }}>
                {initials}
              </Avatar>
            </IconButton>
          </Tooltip>
          <Menu open={Boolean(menuEl)} anchorEl={menuEl} onClose={() => setMenuEl(null)}>
            <MenuItem
              onClick={() => {
                setMenuEl(null);
                void navigate(ROUTES.PROFILE);
              }}
            >
              Profile
            </MenuItem>
            <MenuItem onClick={() => void handleLogout()}>Logout</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
