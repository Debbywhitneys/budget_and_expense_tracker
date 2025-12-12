import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { 
  GroupExpense,
  CreateGroupExpense,
  UpdateGroupExpense
} from '../../types/user/types';

export const groupExpensesApi = createApi({
  reducerPath: 'groupExpensesApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['GroupExpense'],
  endpoints: (builder) => ({
    getGroupExpenses: builder.query<GroupExpense[], { 
      groupId: number; 
      start_date?: string;
      end_date?: string;
      is_settled?: string;
    }>({
      query: ({ groupId, start_date, end_date, is_settled }) => {
        const params = new URLSearchParams();
        if (start_date) params.append('start_date', start_date);
        if (end_date) params.append('end_date', end_date);
        if (is_settled) params.append('is_settled', is_settled);
        return {
          url: `/groups/${groupId}/expenses?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: (_result, _error, { groupId }) => [
        { type: 'GroupExpense', id: groupId }
      ],
    }),

    createGroupExpense: builder.mutation<GroupExpense, { 
      groupId: number; 
      expense: CreateGroupExpense 
    }>({
      query: ({ groupId, expense }) => ({
        url: `/groups/${groupId}/expenses`,
        method: 'POST',
        body: expense,
      }),
      invalidatesTags: (_result, _error, { groupId }) => [
        { type: 'GroupExpense', id: groupId }
      ],
    }),

    getGroupExpense: builder.query<GroupExpense, { 
      groupId: number; 
      expenseId: number 
    }>({
      query: ({ groupId, expenseId }) => ({
        url: `/groups/${groupId}/expenses/${expenseId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, { groupId, expenseId }) => [
        { type: 'GroupExpense', id: `${groupId}-${expenseId}` }
      ],
    }),

    updateGroupExpense: builder.mutation<GroupExpense, { 
      groupId: number; 
      expenseId: number; 
      data: UpdateGroupExpense 
    }>({
      query: ({ groupId, expenseId, data }) => ({
        url: `/groups/${groupId}/expenses/${expenseId}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { groupId, expenseId }) => [
        { type: 'GroupExpense', id: `${groupId}-${expenseId}` },
        { type: 'GroupExpense', id: groupId }
      ],
    }),

    deleteGroupExpense: builder.mutation<{ message: string }, { 
      groupId: number; 
      expenseId: number 
    }>({
      query: ({ groupId, expenseId }) => ({
        url: `/groups/${groupId}/expenses/${expenseId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { groupId, expenseId }) => [
        { type: 'GroupExpense', id: `${groupId}-${expenseId}` },
        { type: 'GroupExpense', id: groupId }
      ],
    }),

    getUserGroupExpenses: builder.query<GroupExpense[], { 
      groupId: number; 
      userId: number 
    }>({
      query: ({ groupId, userId }) => ({
        url: `/groups/${groupId}/expenses/user/${userId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, { groupId }) => [
        { type: 'GroupExpense', id: groupId }
      ],
    }),

    getGroupExpenseStats: builder.query<{
      total_expenses: number;
      total_amount: number;
      this_month_expenses: number;
      this_month_amount: number;
      pending_settlements: number;
      average_expense: number;
    }, number>({
      query: (groupId) => ({
        url: `/groups/${groupId}/expenses/stats`,
        method: 'GET',
      }),
      providesTags: (_result, _error, groupId) => [
        { type: 'GroupExpense', id: groupId }
      ],
    }),
  }),
});

export const {
  useGetGroupExpensesQuery,
  useCreateGroupExpenseMutation,
  useGetGroupExpenseQuery,
  useUpdateGroupExpenseMutation,
  useDeleteGroupExpenseMutation,
  useGetUserGroupExpensesQuery,
  useGetGroupExpenseStatsQuery,
} = groupExpensesApi;