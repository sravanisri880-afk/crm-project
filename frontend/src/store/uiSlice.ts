import { createSlice } from '@reduxjs/toolkit';
import { NOTIFICATIONS, type NotificationItem } from '../data/mockData';

interface UiState {
  notifications: NotificationItem[];
  sidebarCollapsed: boolean;
}

const initialState: UiState = {
  notifications: NOTIFICATIONS,
  sidebarCollapsed: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    markNotificationsRead(state) {
      state.notifications = state.notifications.map((item) => ({ ...item, unread: false }));
    },
    toggleSidebarCollapsed(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
  },
});

export const { markNotificationsRead, toggleSidebarCollapsed } = uiSlice.actions;
export default uiSlice.reducer;
