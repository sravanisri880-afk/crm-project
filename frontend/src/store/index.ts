import { configureStore } from '@reduxjs/toolkit';
import { setAuthFailureHandler } from '../services/api';
import authReducer, { sessionExpired } from './authSlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
  },
});

setAuthFailureHandler(() => {
  store.dispatch(sessionExpired());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
