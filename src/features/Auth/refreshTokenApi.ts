import { createApi } from '@reduxjs/toolkit/query/react';
import type { RefreshTokenRequest, AuthResponse } from '../../types/user/types';
import { baseQueryWithAuth } from '../../utils/baseQuery';

export const refreshTokenApi = createApi({
  reducerPath: 'refreshTokenApi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    refreshToken: builder.mutation<AuthResponse, RefreshTokenRequest>({
      query: (refreshRequest) => ({
        url: '/auth/refresh',
        method: 'POST',
        body: refreshRequest,
      }),
    }),
  }),
});

export const { useRefreshTokenMutation } = refreshTokenApi;

export default refreshTokenApi;