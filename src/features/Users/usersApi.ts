import { createApi } from '@reduxjs/toolkit/query/react';
import type { User } from '../../types/user/types';
import { baseQueryWithAuth } from '../../utils/baseQuery';

export const usersAPI = createApi({
    reducerPath: 'usersAPI',
    baseQuery: baseQueryWithAuth,
    tagTypes: ['getUsers'],
    endpoints: (builder) => ({
        getUsers: builder.query<User[], void>({
            query: () => '/users',
            providesTags: ['getUsers'],
        }),

        getUser: builder.query<User, number>({
            query: (user_id) => `/users/${user_id}`,
            providesTags: ['getUsers'],
        }),

        createUser: builder.mutation<User, Partial<User>>({
            query: (newUser) => ({
                url: '/users',
                method: 'POST',
                body: newUser,
            }),
            invalidatesTags: ['getUsers'],
        }),
        updateUser: builder.mutation<User, { id: number; data: Partial<User> }>({
            query: ({ id, data }) => ({
                url: `/users/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['getUsers'],
        }),
        deleteUser: builder.mutation<{ success: boolean; id: number }, number>({
            query: (id) => ({
                url: `/users/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['getUsers'],
        }),
    }),
});

export const {
    useGetUsersQuery,
    useGetUserQuery,
    useCreateUserMutation,
    useUpdateUserMutation,
    useDeleteUserMutation,
} = usersAPI;

export default usersAPI;