import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { Budget, CreateBudget, UpdateBudget, BudgetFilters, BudgetTransaction, BudgetStatistics } from '../../types/user/types';

export const budgetsApi = createApi({
  reducerPath: 'budgetsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Budget'],
  endpoints: (builder) => ({
    // Get all budgets with optional filtering
    getBudgets: builder.query<Budget[], BudgetFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.period) params.append('period', filters.period);
          if (filters.category) params.append('category', filters.category);
          if (filters.search) params.append('search', filters.search);
        }
        return {
          url: `/budgets?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Budget'],
    }),

    // Get budget by ID
    getBudget: builder.query<Budget, number>({
      query: (id) => ({
        url: `/budgets/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: 'Budget', id }],
    }),

    // Get budget transactions
    getBudgetTransactions: builder.query<BudgetTransaction[], { budgetId: number; timeframe?: 'week' | 'month' | 'year' }>({
      query: ({ budgetId, timeframe = 'month' }) => ({
        url: `/budgets/${budgetId}/transactions?timeframe=${timeframe}`,
        method: 'GET',
      }),
    }),

    // Get budget statistics
    getBudgetStatistics: builder.query<BudgetStatistics, { budgetId: number; period?: string }>({
      query: ({ budgetId, period }) => {
        const params = new URLSearchParams();
        if (period) params.append('period', period);
        return {
          url: `/budgets/${budgetId}/statistics?${params.toString()}`,
          method: 'GET',
        };
      },
    }),

    // Create new budget
    createBudget: builder.mutation<Budget, CreateBudget>({
      query: (budget) => ({
        url: '/budgets',
        method: 'POST',
        body: budget,
      }),
      invalidatesTags: ['Budget'],
    }),

    // Update budget
    updateBudget: builder.mutation<Budget, { id: number; data: UpdateBudget }>({
      query: ({ id, data }) => ({
        url: `/budgets/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Budget', id }, 'Budget'],
    }),

    // Delete budget
    deleteBudget: builder.mutation<{ success: boolean }, number>({
      query: (id) => ({
        url: `/budgets/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Budget', id }, 'Budget'],
    }),

    // Get budget spending breakdown
    getBudgetSpendingBreakdown: builder.query<Array<{
      category: string;
      amount: number;
      percentage: number;
      color: string;
    }>, { budgetId: number; timeframe?: 'week' | 'month' | 'year' }>({
      query: ({ budgetId, timeframe = 'month' }) => ({
        url: `/budgets/${budgetId}/spending-breakdown?timeframe=${timeframe}`,
        method: 'GET',
      }),
    }),

    // Get budget alerts
    getBudgetAlerts: builder.query<Array<{
      id: number;
      budgetId: number;
      type: 'warning' | 'danger';
      message: string;
      percentage: number;
    }>, void>({
      query: () => ({
        url: '/budgets/alerts',
        method: 'GET',
      }),
    }),

    // Get budget vs actual report (MISSING ENDPOINT)
    getBudgetVsActual: builder.query<Array<{
      budget_id: number;
      budget_name: string;
      category_name: string;
      budgeted_amount: number;
      actual_spent: number;
      variance: number;
      variance_percentage: number;
      period: string;
      status: 'under_budget' | 'on_budget' | 'over_budget';
    }>, void>({
      query: () => ({
        url: '/budgets/vs-actual',
        method: 'GET',
      }),
      providesTags: ['Budget'],
    }),

    // Rollover budgets (MISSING ENDPOINT)
    rolloverBudgets: builder.mutation<{
      success: boolean;
      rolled_over_budgets: Array<{
        budget_id: number;
        previous_balance: number;
        new_balance: number;
      }>;
    }, {
      budget_ids: number[];
      rollover_type: 'full' | 'partial';
      rollover_percentage?: number;
    }>({
      query: (rolloverData) => ({
        url: '/budgets/rollover',
        method: 'POST',
        body: rolloverData,
      }),
      invalidatesTags: ['Budget'],
    }),
  }),
});

export const {
  useGetBudgetsQuery,
  useGetBudgetQuery,
  useGetBudgetTransactionsQuery,
  useGetBudgetStatisticsQuery,
  useCreateBudgetMutation,
  useUpdateBudgetMutation,
  useDeleteBudgetMutation,
  useGetBudgetSpendingBreakdownQuery,
  useGetBudgetAlertsQuery,
  useGetBudgetVsActualQuery,
  useRolloverBudgetsMutation,
} = budgetsApi;