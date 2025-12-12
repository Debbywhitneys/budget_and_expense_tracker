import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { Account, CreateAccount, UpdateAccount, AccountFilters, AccountStatistics, Transaction } from '../../types/user/types';

export const accountsApi = createApi({
  reducerPath: 'accountsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Account'],
  endpoints: (builder) => ({
    // Get all accounts with optional filtering
    getAccounts: builder.query<Account[], AccountFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.type && filters.type !== 'all') params.append('type', filters.type);
          if (filters.search) params.append('search', filters.search);
        }
        return {
          url: `/accounts?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Account'],
    }),

    // Get account by ID
    getAccount: builder.query<Account, number>({
      query: (id) => ({
        url: `/accounts/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: 'Account', id }],
    }),

    // Get total balance across all accounts
    getTotalBalance: builder.query<{ total_balance: number }, void>({
      query: () => ({
        url: '/accounts/total-balance',
        method: 'GET',
      }),
      providesTags: ['Account'],
    }),

    // Get account statistics
    getAccountStatistics: builder.query<AccountStatistics, void>({
      query: () => ({
        url: '/accounts/statistics',
        method: 'GET',
      }),
      providesTags: ['Account'],
    }),

    // Create new account
    createAccount: builder.mutation<Account, CreateAccount>({
      query: (account) => ({
        url: '/accounts',
        method: 'POST',
        body: account,
      }),
      invalidatesTags: ['Account'],
    }),

    // Update account
    updateAccount: builder.mutation<Account, { id: number; data: UpdateAccount }>({
      query: ({ id, data }) => ({
        url: `/accounts/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Account', id }, 'Account'],
    }),

    // Delete account
    deleteAccount: builder.mutation<{ success: boolean }, number>({
      query: (id) => ({
        url: `/accounts/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Account', id }, 'Account'],
    }),

    // Adjust account balance
    adjustAccountBalance: builder.mutation<{ success: boolean }, {
      id: number;
      amount: number;
      note: string;
    }>({
      query: ({ id, amount, note }) => ({
        url: `/accounts/${id}/adjust-balance`,
        method: 'PATCH',
        body: { amount, note },
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Account', id }, 'Account'],
    }),

    // Archive/unarchive account
    archiveAccount: builder.mutation<{ success: boolean }, {
      id: number;
      archive: boolean;
    }>({
      query: ({ id, archive }) => ({
        url: `/accounts/${id}/archive`,
        method: 'PATCH',
        body: { archive },
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Account', id }, 'Account'],
    }),

    // Get account transactions
    getAccountTransactions: builder.query<Transaction[], { accountId: number; timeframe?: 'week' | 'month' | 'year' }>({
      query: ({ accountId, timeframe = 'month' }) => ({
        url: `/accounts/${accountId}/transactions?timeframe=${timeframe}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, { accountId }) => [{ type: 'Account', id: accountId }],
    }),

    // Get account balance history
    getAccountBalanceHistory: builder.query<Array<{
      date: string;
      balance: number;
    }>, { accountId: number; timeframe?: 'month' | 'quarter' | 'year' }>({
      query: ({ accountId, timeframe = 'month' }) => ({
        url: `/accounts/${accountId}/balance-history?timeframe=${timeframe}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, { accountId }) => [{ type: 'Account', id: accountId }],
    }),

    // Transfer between accounts
    transferBetweenAccounts: builder.mutation<{ success: boolean }, {
      from_account_id: number;
      to_account_id: number;
      amount: number;
      description?: string;
    }>({
      query: (transferData) => ({
        url: '/accounts/transfer',
        method: 'POST',
        body: transferData,
      }),
      invalidatesTags: ['Account'],
    }),
  }),
});

export const {
  useGetAccountsQuery,
  useGetAccountQuery,
  useGetTotalBalanceQuery,
  useGetAccountStatisticsQuery,
  useCreateAccountMutation,
  useUpdateAccountMutation,
  useDeleteAccountMutation,
  useAdjustAccountBalanceMutation,
  useArchiveAccountMutation,
  useGetAccountTransactionsQuery,
  useGetAccountBalanceHistoryQuery,
  useTransferBetweenAccountsMutation,
} = accountsApi;