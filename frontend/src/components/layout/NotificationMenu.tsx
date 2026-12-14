import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks/useStore';
import { markNotificationsRead } from '../../store/uiSlice';

export function NotificationMenu() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const notifications = useAppSelector((state) => state.ui.notifications);
  const unread = notifications.filter((item) => item.unread).length;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  return (
    <>
      <IconButton
        color="inherit"
        aria-label="Notifications"
        onClick={(event) => {
          setAnchor(event.currentTarget);
          dispatch(markNotificationsRead());
        }}
      >
        <Badge badgeContent={unread} color="error">
          <NotificationsNoneOutlined />
        </Badge>
      </IconButton>
      <Menu
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { width: 360, maxWidth: '90vw' } } }}
      >
        <Typography variant="subtitle2" sx={{ px: 2, pt: 1 }}>
          Notifications
        </Typography>
        <List dense>
          {notifications.map((item) => (
            <ListItemButton
              key={item.id}
              onClick={() => {
                setAnchor(null);
                void navigate(item.path);
              }}
            >
              <ListItemText
                primary={item.title}
                secondary={`${item.body} · ${item.time}`}
                slotProps={{
                  primary: { sx: { fontWeight: item.unread ? 700 : 500 } },
                }}
              />
            </ListItemButton>
          ))}
        </List>
      </Menu>
    </>
  );
}
