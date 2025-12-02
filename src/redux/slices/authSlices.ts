import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from "@reduxjs/toolkit";

interface User {
  id?: string | number;
  email?: string;
  fullName?: string;
  // add backend user fields as needed
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  loading: false,
  error: null,
};

// Async thunk for login
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: { username: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3002';
      const response = await fetch(`${baseUrl}/auth/signin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return rejectWithValue(errorData.message || 'Login failed');
      }

      const data = await response.json();
      return data;
    } catch {
      return rejectWithValue('Network error. Please check your connection.');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; accessToken: string; refreshToken?: string }>
    ) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken ?? null;
      try {
        localStorage.setItem(
          'auth',
          JSON.stringify({
            user: state.user,
            accessToken: state.accessToken,
            refreshToken: state.refreshToken,
          })
        );
      } catch { /* ignore */ }
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.loading = false;
      state.error = null;
      try {
        localStorage.removeItem('auth');
      } catch { /* ignore */ }
    },
    loadAuthFromStorage: (state) => {
      try {
        const raw = localStorage.getItem('auth');
        if (raw) {
          const parsed = JSON.parse(raw);
          state.user = parsed.user ?? null;
          state.accessToken = parsed.accessToken ?? null;
          state.refreshToken = parsed.refreshToken ?? null;
        }
      } catch {
        // ignore parse errors
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken ?? null;
        try {
          localStorage.setItem(
            'auth',
            JSON.stringify({
              user: state.user,
              accessToken: state.accessToken,
              refreshToken: state.refreshToken,
            })
          );
        } catch { /* ignore */ }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setCredentials, logout, loadAuthFromStorage, clearError } = authSlice.actions;
export default authSlice.reducer;

