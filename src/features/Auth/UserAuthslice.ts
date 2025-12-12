import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../../types/user/types';

// Auth state user type extending the main User interface
export type AuthenticatedUser = User;

export interface UserAuthenticatedState {
  user: AuthenticatedUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// Load initial state from localStorage
const loadInitialAuthState = () => {
  try {
    const userStr = localStorage.getItem('user');
    const tokenStr = localStorage.getItem('token');
    
    return {
      user: userStr ? JSON.parse(userStr) : null,
      token: tokenStr || null,
      isAuthenticated: !!tokenStr,
      loading: false,
      error: null,
    };
  } catch (error) {
    console.error('Error loading auth from storage:', error);
    return {
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,
    };
  }
};

const initialState: UserAuthenticatedState = loadInitialAuthState();

const userAuthenticationSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setCredentials: (state, action: PayloadAction<{user: AuthenticatedUser; token: string; refreshToken?: string}>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.loading = false;
      state.error = null;
      
      // Persist to localStorage
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      localStorage.setItem('token', action.payload.token);
      if (action.payload.refreshToken) {
        localStorage.setItem('refreshToken', action.payload.refreshToken);
      }
    },
    setUserDetails: (state, action: PayloadAction<AuthenticatedUser>) => {
      state.user = action.payload;
      localStorage.setItem('user', JSON.stringify(action.payload));
    },
    updateToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
      localStorage.setItem('token', action.payload);
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      
      // Clear localStorage
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    },
    
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setLoading,
  setError,
  setCredentials,
  setUserDetails,
  updateToken,
  logout,
  clearError,
} = userAuthenticationSlice.actions;

// Load auth from storage action
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadAuthFromStorage = () => (dispatch: any) => {
  const authState = loadInitialAuthState();
  if (authState.isAuthenticated && authState.user && authState.token) {
    dispatch(setCredentials({
      user: authState.user,
      token: authState.token,
    }));
  }
};

export default userAuthenticationSlice.reducer;