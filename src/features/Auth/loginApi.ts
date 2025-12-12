import { createApi } from '@reduxjs/toolkit/query/react';
import type { AuthResponse, AuthRequest } from '../../types/user/types';
import { baseQueryWithAuth } from '../../utils/baseQuery';

export const loginApi = createApi({
  reducerPath: 'loginApi',  // Fixed: Changed from 'authApi' to prevent conflicts
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, AuthRequest>({
      query: (user) => ({
        url: '/auth/signin',
        method: 'POST',
        body: user,
      }),
    }),
  }),
});

export const { useLoginMutation: useSigninMutation } = loginApi;

// export default loginApi;

