import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { 
  DashboardSummary, 
  SpendingByCategory, 
  IncomeExpenseTrends,
  Transaction
} from '../../types/user/types';

export const analyticsApi = createApi({
  reducerPath: 'analyticsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Analytics'],
  endpoints: (builder) => ({
    // Get dashboard summary data - matches backend endpoint /analytics/dashboard-summary/:userId
    getDashboardSummary: builder.query<DashboardSummary, number>({
      query: (userId) => ({
        url: `/analytics/dashboard-summary/${userId}`,
        method: 'GET',
      }),
      providesTags: ['Analytics'],
    }),

    // Get spending by category analysis - matches backend endpoint /analytics/spending-by-category
    getSpendingByCategory: builder.query<SpendingByCategory[], {
      userId: number;
      startDate?: string;
      endDate?: string;
    }>({
      query: ({ userId, startDate, endDate }) => {
        const params = new URLSearchParams();
        params.append('userId', userId.toString());
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return {
          url: `/analytics/spending-by-category?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Analytics'],
    }),

    // Get income vs expense trends - matches backend endpoint /analytics/income-expense-trends
    getIncomeExpenseTrends: builder.query<IncomeExpenseTrends[], {
      userId: number;
      startDate?: string;
      endDate?: string;
      groupBy?: 'day' | 'month';
    }>({
      query: ({ userId, startDate, endDate, groupBy = 'month' }) => {
        const params = new URLSearchParams();
        params.append('userId', userId.toString());
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        params.append('groupBy', groupBy);
        return {
          url: `/analytics/income-expense-trends?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Analytics'],
    }),

    // Get monthly comparison - matches backend endpoint /analytics/monthly-comparison/:userId/:year
    getMonthlyComparison: builder.query<Array<{
      month: string;
      income: number;
      expense: number;
      net: number;
    }>, { userId: number; year: number }>({
      query: ({ userId, year }) => ({
        url: `/analytics/monthly-comparison/${userId}/${year}`,
        method: 'GET',
      }),
      providesTags: ['Analytics'],
    }),

    // Get cash flow analysis - matches backend endpoint /analytics/cash-flow
    getCashFlowAnalysis: builder.query<Array<{
      period: string;
      cash_in: number;
      cash_out: number;
      net_flow: number;
      cumulative_balance: number;
    }>, {
      userId: number;
      startDate: string;
      endDate: string;
    }>({
      query: ({ userId, startDate, endDate }) => {
        const params = new URLSearchParams();
        params.append('userId', userId.toString());
        params.append('startDate', startDate);
        params.append('endDate', endDate);
        return {
          url: `/analytics/cash-flow?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Analytics'],
    }),

    // Get net worth calculation - matches backend endpoint /analytics/net-worth/:userId
    getNetWorth: builder.query<{
      total_assets: number;
      total_liabilities: number;
      net_worth: number;
    }, number>({
      query: (userId) => ({
        url: `/analytics/net-worth/${userId}`,
        method: 'GET',
      }),
      providesTags: ['Analytics'],
    }),

    // Get dashboard summary with stats - matches backend endpoint /analytics/dashboard-summary/:userId
    getDashboardStats: builder.query<{
      total_balance: number;
      monthly_income: number;
      monthly_expense: number;
      savings_rate: number;
      active_budgets: number;
      budget_alerts: number;
      recent_transactions: number;
    }, number>({
      query: (userId) => ({
        url: `/analytics/dashboard-summary/${userId}`,
        method: 'GET',
      }),
      providesTags: ['Analytics'],
    }),

    // Get recent transactions list - matches backend endpoint /analytics/list
    getRecentTransactions: builder.query<Transaction[], {
      userId: number;
      sort?: 'asc' | 'desc';
      limit?: number;
      since?: string;
      fromId?: number;
    }>({
      query: ({ userId, sort = 'desc', limit = 100, since, fromId }) => {
        const params = new URLSearchParams();
        params.append('userId', userId.toString());
        params.append('sort', sort);
        if (limit) params.append('limit', limit.toString());
        if (since) params.append('since', since);
        if (fromId) params.append('fromId', fromId.toString());
        return {
          url: `/analytics/list?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Analytics', 'Transaction'],
      transformResponse: (response: Transaction[]) => {
        // Return the transaction array directly from analytics list
        return response || [];
      },
    }),
  }),
});

export const {
  useGetDashboardSummaryQuery,
  useGetSpendingByCategoryQuery,
  useGetIncomeExpenseTrendsQuery,
  useGetMonthlyComparisonQuery,
  useGetCashFlowAnalysisQuery,
  useGetNetWorthQuery,
  useGetDashboardStatsQuery,
  useGetRecentTransactionsQuery,
} = analyticsApi;