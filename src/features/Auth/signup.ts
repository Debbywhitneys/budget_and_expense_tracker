// src/features/registration/registrationSlice.ts
import { createApi } from '@reduxjs/toolkit/query/react';
import type { User } from '../../types/user/types';
import { UserRole } from '../../constants/enums';
import { baseQueryWithAuth } from '../../utils/baseQuery';

export const registrationAPI = createApi({
    reducerPath: 'registrationAPI',
    baseQuery: baseQueryWithAuth,
    tagTypes: ['User'],
    endpoints: (builder) => ({
        registerUser: builder.mutation<User, Partial<User>>({
            query: (newUser) => ({
                url: '/auth/signup',
                method: 'POST',
                body: {
                    email: newUser.email,
                    password: newUser.passwordHash, // Fixed: was passwordHash
                    username: newUser.username,
                    fullName: newUser.fullName,
                    phoneNumber: newUser.phoneNumber,
                    userRole: newUser.userRole || UserRole.USER, // Use proper enum
                    currency: newUser.currency || 'USD', // Add optional field
                    timezone: newUser.timezone || 'UTC', // Add optional field
                },
                headers: {
                    'Content-Type': 'application/json',
                },
            }),
            invalidatesTags: [{ type: 'User', id: 'LIST' }],
        }),
    }),
});

export const { useRegisterUserMutation: useSignupMutation } = registrationAPI;
export default registrationAPI;