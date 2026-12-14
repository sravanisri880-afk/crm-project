import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  changePasswordRequest,
  fetchCurrentUser,
  forgotPasswordRequest,
  loginRequest,
  logoutRequest,
  refreshRequest,
  registerRequest,
  resetPasswordRequest,
} from '../services/authApi';
import type { AuthUser } from '../types/auth';
import { tokenStore } from './tokenStore';
import { isDemoSession, setDemoSession } from '../utils/sessionPrefs';

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: AuthUser | null;
  status: AuthStatus;
  initialized: boolean;
  error: string | null;
  info: string | null;
}

const initialState: AuthState = {
  user: null,
  status: 'idle',
  initialized: false,
  error: null,
  info: null,
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string }; status?: number } })
      .response;
    if (response?.data?.message) {
      return response.data.message;
    }
    if (!response) {
      return 'Network error. Please check your connection and try again.';
    }
  }
  return fallback;
}

export const registerUser = createAsyncThunk(
  'auth/register',
  async (
    payload: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      password: string;
    },
    { rejectWithValue },
  ) => {
    try {
      return await registerRequest(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Registration failed'));
    }
  },
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      return await loginRequest(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Invalid email or password'));
    }
  },
);

export const restoreSession = createAsyncThunk('auth/restore', async (_, { rejectWithValue }) => {
  if (isDemoSession()) {
    setDemoSession(false);
  }
  try {
    return await refreshRequest();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Session expired'));
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await logoutRequest();
  } catch {
    // Clear local session even if the API call fails.
  }
});

export const loadCurrentUser = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    return await fetchCurrentUser();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Unable to load profile'));
  }
});

export const forgotPassword = createAsyncThunk(
  'auth/forgotPassword',
  async (email: string, { rejectWithValue }) => {
    try {
      return await forgotPasswordRequest(email);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to send reset instructions'));
    }
  },
);

export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async (payload: { token: string; password: string }, { rejectWithValue }) => {
    try {
      return await resetPasswordRequest(payload.token, payload.password);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to reset password'));
    }
  },
);

export const changePassword = createAsyncThunk(
  'auth/changePassword',
  async (payload: { currentPassword: string; newPassword: string }, { rejectWithValue }) => {
    try {
      return await changePasswordRequest(payload.currentPassword, payload.newPassword);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to change password'));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthFeedback(state) {
      state.error = null;
      state.info = null;
    },
    sessionExpired(state) {
      setDemoSession(false);
      tokenStore.set(null);
      state.user = null;
      state.status = 'unauthenticated';
      state.initialized = true;
      state.error = 'Your session has expired. Please sign in again.';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.info = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.status = 'unauthenticated';
        state.initialized = true;
        state.info = 'Account created. You can sign in now.';
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'unauthenticated';
        state.initialized = true;
        state.error = typeof action.payload === 'string' ? action.payload : 'Registration failed';
      })
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.info = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        setDemoSession(false);
        tokenStore.set(action.payload.accessToken);
        state.user = action.payload.user;
        state.status = 'authenticated';
        state.initialized = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        tokenStore.set(null);
        state.user = null;
        state.status = 'unauthenticated';
        state.initialized = true;
        state.error =
          typeof action.payload === 'string' ? action.payload : 'Invalid email or password';
      })
      .addCase(restoreSession.pending, (state) => {
        if (state.status === 'idle') {
          state.status = 'loading';
        }
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (action.payload.accessToken) {
          tokenStore.set(action.payload.accessToken);
        } else {
          tokenStore.set(null);
        }
        state.user = action.payload.user;
        state.status = 'authenticated';
        state.initialized = true;
        state.error = null;
      })
      .addCase(restoreSession.rejected, (state) => {
        tokenStore.set(null);
        state.user = null;
        state.status = 'unauthenticated';
        state.initialized = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        setDemoSession(false);
        tokenStore.set(null);
        state.user = null;
        state.status = 'unauthenticated';
        state.initialized = true;
        state.error = null;
        state.info = 'You have been logged out.';
      })
      .addCase(loadCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.info = action.payload;
        state.error = null;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.error = typeof action.payload === 'string' ? action.payload : 'Request failed';
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.info = action.payload;
        state.error = null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.error = typeof action.payload === 'string' ? action.payload : 'Reset failed';
      })
      .addCase(changePassword.fulfilled, (state, action) => {
        setDemoSession(false);
        tokenStore.set(null);
        state.user = null;
        state.status = 'unauthenticated';
        state.initialized = true;
        state.info = action.payload;
        state.error = null;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.error =
          typeof action.payload === 'string' ? action.payload : 'Unable to change password';
      });
  },
});

export const { clearAuthFeedback, sessionExpired } = authSlice.actions;
export default authSlice.reducer;
