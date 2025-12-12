import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { 
  ExpenseSplit,
  CreateExpenseSplit,
  UpdateExpenseSplit,
  SplitSuggestion
} from '../../types/group-admin/group-admin';

export const expenseSplitsApi = createApi({
  reducerPath: 'expenseSplitsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['ExpenseSplit'],
  endpoints: (builder) => ({
    // Get all splits for an expense
    getExpenseSplits: builder.query<ExpenseSplit[], number>({
      query: (expenseId) => ({
        url: `/expense-splits/expense/${expenseId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, expenseId) => [
        { type: 'ExpenseSplit', id: expenseId }
      ],
    }),

    // Get splits for a user across all expenses
    getUserSplits: builder.query<ExpenseSplit[], { 
      userId: number; 
      groupId?: number;
      status?: 'pending' | 'settled' | 'all';
    }>({
      query: ({ userId, groupId, status = 'all' }) => {
        const params = new URLSearchParams();
        if (groupId) params.append('groupId', groupId.toString());
        if (status !== 'all') params.append('status', status);
        
        return {
          url: `/expense-splits/user/${userId}?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['ExpenseSplit'],
    }),

    // Get splits for a group
    getGroupSplits: builder.query<ExpenseSplit[], { 
      groupId: number; 
      status?: 'pending' | 'settled' | 'all';
      limit?: number;
    }>({
      query: ({ groupId, status = 'all', limit = 50 }) => {
        const params = new URLSearchParams();
        if (status !== 'all') params.append('status', status);
        params.append('limit', limit.toString());
        
        return {
          url: `/expense-splits/group/${groupId}?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: (_result, _error, { groupId }) => [
        { type: 'ExpenseSplit', id: groupId }
      ],
    }),

    // Create expense split
    createExpenseSplit: builder.mutation<ExpenseSplit, CreateExpenseSplit>({
      query: (split) => ({
        url: '/expense-splits',
        method: 'POST',
        body: split,
      }),
      invalidatesTags: (_result, _error, { expense_id }) => [
        { type: 'ExpenseSplit', id: expense_id }
      ],
    }),

    // Update expense split
    updateExpenseSplit: builder.mutation<ExpenseSplit, { 
      splitId: number; 
      data: UpdateExpenseSplit 
    }>({
      query: ({ splitId, data }) => ({
        url: `/expense-splits/${splitId}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { splitId }) => [
        { type: 'ExpenseSplit', id: splitId }
      ],
    }),

    // Delete expense split
    deleteExpenseSplit: builder.mutation<{ success: boolean }, number>({
      query: (splitId) => ({
        url: `/expense-splits/${splitId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, splitId) => [
        { type: 'ExpenseSplit', id: splitId }
      ],
    }),

    // Get split suggestions for an expense
    getSplitSuggestions: builder.query<SplitSuggestion[], {
      expenseId: number;
      totalAmount: number;
      participantIds: number[];
    }>({
      query: ({ expenseId, totalAmount, participantIds }) => ({
        url: `/expense-splits/suggestions/${expenseId}`,
        method: 'POST',
        body: { total_amount: totalAmount, participant_ids: participantIds },
      }),
    }),

    // Apply split suggestion
    applySplitSuggestion: builder.mutation<ExpenseSplit[], {
      expenseId: number;
      suggestion: SplitSuggestion;
    }>({
      query: ({ expenseId, suggestion }) => ({
        url: `/expense-splits/apply-suggestion/${expenseId}`,
        method: 'POST',
        body: suggestion,
      }),
      invalidatesTags: (_result, _error, { expenseId }) => [
        { type: 'ExpenseSplit', id: expenseId }
      ],
    }),

    // Mark split as paid
    markSplitPaid: builder.mutation<ExpenseSplit, {
      splitId: number;
      amountPaid: number;
      paidAt?: string;
      notes?: string;
    }>({
      query: ({ splitId, amountPaid, paidAt, notes }) => ({
        url: `/expense-splits/${splitId}/mark-paid`,
        method: 'POST',
        body: { amount_paid: amountPaid, paid_at: paidAt, notes },
      }),
      invalidatesTags: (_result, _error, { splitId }) => [
        { type: 'ExpenseSplit', id: splitId }
      ],
    }),

    // Bulk update splits for an expense
    bulkUpdateSplits: builder.mutation<ExpenseSplit[], {
      expenseId: number;
      updates: Array<{
        splitId: number;
        amount: number;
        split_percentage: number;
      }>;
    }>({
      query: ({ expenseId, updates }) => ({
        url: `/expense-splits/bulk-update/${expenseId}`,
        method: 'PATCH',
        body: { updates },
      }),
      invalidatesTags: (_result, _error, { expenseId }) => [
        { type: 'ExpenseSplit', id: expenseId }
      ],
    }),

    // Get split statistics
    getSplitStats: builder.query<{
      total_splits: number;
      total_amount: number;
      pending_amount: number;
      paid_amount: number;
      settled_amount: number;
      average_split_amount: number;
      your_total_owed: number;
      your_total_paid: number;
      group_split_summary: Array<{
        group_id: number;
        group_name: string;
        total_owed: number;
        total_paid: number;
        pending_splits: number;
      }>;
    }, {
      userId: number;
      groupId?: number;
    }>({
      query: ({ userId, groupId }) => ({
        url: groupId ? 
          `/expense-splits/stats/${groupId}/user/${userId}` : 
          `/expense-splits/stats/user/${userId}`,
        method: 'GET',
      }),
      providesTags: ['ExpenseSplit'],
    }),

    // Get split analytics
    getSplitAnalytics: builder.query<{
      monthly_splits: Array<{
        month: string;
        total_splits: number;
        total_amount: number;
        your_owed: number;
        your_paid: number;
      }>;
      split_methods: Array<{
        method: string;
        count: number;
        percentage: number;
      }>;
      top_groups: Array<{
        group_id: number;
        group_name: string;
        split_count: number;
        total_amount: number;
      }>;
    }, {
      userId: number;
      period?: 'month' | 'quarter' | 'year';
      groupId?: number;
    }>({
      query: ({ userId, period = 'month', groupId }) => {
        const params = new URLSearchParams();
        params.append('period', period);
        if (groupId) params.append('groupId', groupId.toString());
        
        return {
          url: `/expense-splits/analytics/${userId}?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['ExpenseSplit'],
    }),

    // Get settlement eligible splits
    getSettlementEligibleSplits: builder.query<Array<{
      split_id: number;
      expense_id: number;
      expense_name: string;
      amount_owed: number;
      group_id: number;
      group_name: string;
      due_date?: string;
    }>, {
      userId: number;
      groupId?: number;
      minAmount?: number;
    }>({
      query: ({ userId, groupId, minAmount = 0 }) => {
        const params = new URLSearchParams();
        if (groupId) params.append('groupId', groupId.toString());
        if (minAmount > 0) params.append('minAmount', minAmount.toString());
        
        return {
          url: `/expense-splits/settlement-eligible/${userId}?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['ExpenseSplit'],
    }),

    // Recalculate splits for an expense
    recalculateSplits: builder.mutation<ExpenseSplit[], {
      expenseId: number;
      totalAmount: number;
      participantIds: number[];
      splitMethod: 'equal' | 'percentage' | 'exact_amount' | 'shares';
      customSplits?: Array<{
        user_id: number;
        amount: number;
        percentage?: number;
      }>;
    }>({
      query: ({ expenseId, totalAmount, participantIds, splitMethod, customSplits }) => ({
        url: `/expense-splits/recalculate/${expenseId}`,
        method: 'POST',
        body: {
          total_amount: totalAmount,
          participant_ids: participantIds,
          split_method: splitMethod,
          custom_splits: customSplits,
        },
      }),
      invalidatesTags: (_result, _error, { expenseId }) => [
        { type: 'ExpenseSplit', id: expenseId }
      ],
    }),

    // Get split history/audit log
    getSplitHistory: builder.query<Array<{
      id: string;
      action: string;
      split_id: number;
      expense_id: number;
      performed_by: string;
      old_values?: Record<string, unknown>;
      new_values?: Record<string, unknown>;
      timestamp: string;
    }>, {
      expenseId?: number;
      userId?: number;
      groupId?: number;
      limit?: number;
    }>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.expenseId) searchParams.append('expenseId', params.expenseId.toString());
        if (params.userId) searchParams.append('userId', params.userId.toString());
        if (params.groupId) searchParams.append('groupId', params.groupId.toString());
        if (params.limit) searchParams.append('limit', params.limit.toString());
        
        return {
          url: `/expense-splits/history?${searchParams.toString()}`,
          method: 'GET',
        };
      },
    }),
  }),
});

export const {
  useGetExpenseSplitsQuery,
  useGetUserSplitsQuery,
  useGetGroupSplitsQuery,
  useCreateExpenseSplitMutation,
  useUpdateExpenseSplitMutation,
  useDeleteExpenseSplitMutation,
  useGetSplitSuggestionsQuery,
  useApplySplitSuggestionMutation,
  useMarkSplitPaidMutation,
  useBulkUpdateSplitsMutation,
  useGetSplitStatsQuery,
  useGetSplitAnalyticsQuery,
  useGetSettlementEligibleSplitsQuery,
  useRecalculateSplitsMutation,
  useGetSplitHistoryQuery,
} = expenseSplitsApi;