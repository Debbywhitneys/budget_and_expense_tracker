import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { logout } from '../features/Auth/UserAuthslice';

// Hardcoded configuration (since config.ts was removed)
const APP_VERSION = '1.0.0';

// Detect if we're in development mode and use proxy
const isDevelopment = import.meta.env.DEV || window.location.hostname === 'localhost';
const API_BASE_URL = isDevelopment ? '/api' : 'http://localhost:3002';

// Simple base query with authentication
const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    headers.set('Content-Type', 'application/json');
    
    // Only add custom headers in production to prevent CORS issues during development
    if (!isDevelopment) {
      headers.set('X-App-Version', APP_VERSION);
      headers.set('X-Environment', import.meta.env.PROD ? 'production' : 'staging');
    }
    
    return headers;
  },
});

// Simplified token refresh function
const attemptTokenRefresh = async (): Promise<boolean> => {
  const refreshToken = localStorage.getItem('refreshToken');
  
  if (!refreshToken) {
    return false;
  }
  
  try {
    // Use direct URL for refresh token endpoint to avoid proxy issues
    const response = await fetch(`${isDevelopment ? 'http://localhost:3002' : API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });
    
    if (response.ok) {
      const data = await response.json();
      
      // Update localStorage with new tokens
      localStorage.setItem('token', data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }
      
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

// Base query with automatic token refresh
export const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);
  
  // Handle 401 errors with automatic token refresh
  if (result.error && result.error.status === 401) {
    const refreshSucceeded = await attemptTokenRefresh();
    
    if (refreshSucceeded) {
      // Retry original request after token refresh
      result = await baseQuery(args, api, extraOptions);
    } else {
      // If refresh failed, logout user
      api.dispatch(logout());
    }
  }
  
  return result;
};

export default baseQueryWithAuth;