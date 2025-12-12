import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { Transaction, CreateTransaction } from '../../types/user/types';

export const transactionsApi = createApi({
  reducerPath: 'transactionsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Transaction'],
  endpoints: (builder) => ({
    // Get all transactions with optional filtering (read-only from analytics endpoint)
    getTransactions: builder.query<Transaction[], { userId: number; limit?: number; sort?: 'asc' | 'desc' }>({
      query: ({ userId, limit = 100, sort = 'desc' }) => {
        const params = new URLSearchParams();
        params.append('userId', userId.toString());
        params.append('limit', limit.toString());
        params.append('sort', sort);
        
        return {
          url: `/analytics/list?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Transaction'],
      transformResponse: (response: Transaction[]) => {
        // Return the transaction array directly from analytics list
        return response || [];
      },
    }),

    // Get recent transactions with limits (read-only from analytics endpoint)
    getRecentTransactions: builder.query<Transaction[], { userId: number; limit?: number }>({
      query: ({ userId, limit = 10 }) => {
        const params = new URLSearchParams();
        params.append('userId', userId.toString());
        params.append('limit', limit.toString());
        params.append('sort', 'desc');
        
        return {
          url: `/analytics/list?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Transaction'],
      transformResponse: (response: Transaction[]) => {
        // Return the transaction array directly from analytics list
        return response || [];
      },
    }),

    // Create new transaction via POST /analytics endpoint
    createTransaction: builder.mutation<Transaction, CreateTransaction>({
      query: (transaction) => ({
        url: '/analytics',
        method: 'POST',
        body: transaction,
      }),
      invalidatesTags: ['Transaction'],
      transformResponse: (response: Transaction) => {
        return response;
      },
    }),

    // Update transaction via PUT /analytics/:id endpoint
    updateTransaction: builder.mutation<Transaction, { id: number; data: Partial<CreateTransaction> }>({
      query: ({ id, data }) => ({
        url: `/analytics/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Transaction', id }, 'Transaction'],
      transformResponse: (response: Transaction) => {
        return response;
      },
    }),

    // Delete transaction via DELETE /analytics/:id endpoint
    deleteTransaction: builder.mutation<{ success: boolean }, number>({
      query: (id) => ({
        url: `/analytics/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Transaction', id }, 'Transaction'],
    }),
  }),
});

export const {
  useGetTransactionsQuery,
  useGetRecentTransactionsQuery,
  useCreateTransactionMutation,
  useUpdateTransactionMutation,
  useDeleteTransactionMutation,
} = transactionsApi;