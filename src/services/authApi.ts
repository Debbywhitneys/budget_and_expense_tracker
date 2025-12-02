import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

interface SignInRequest {
  email: string;
  password: string;
}

interface SignUpRequest {
  fullName?: string;
  username: string;
  email: string;
  password: string;
}

interface AuthResponse {
  user: any;
  accessToken: string;
  refreshToken?: string;
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery,
  tagTypes: ['Auth'],
  endpoints: (builder) => ({
    // matches backend: POST /auth/signin
    signIn: builder.mutation<AuthResponse, SignInRequest>({
      query: (credentials) => ({
        url: '/auth/signin',
        method: 'POST',
        body: credentials,
      }),
    }),
    // matches backend: POST /auth/signup
    signUp: builder.mutation<AuthResponse, SignUpRequest>({
      query: (payload) => ({
        url: '/auth/signup',
        method: 'POST',
        body: payload,
      }),
    }),
    // add refresh or signout endpoints if needed
  }),
});

export const { useSignInMutation, useSignUpMutation } = authApi;
