import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { 
  FinancialGoal, 
  CreateFinancialGoal, 
  UpdateFinancialGoal, 
  FinancialGoalFilters,
  FinancialGoalStatistics,
  GoalAllocation
} from '../../types/user/types';

export const financialGoalsApi = createApi({
  reducerPath: 'financialGoalsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['FinancialGoal'],
  endpoints: (builder) => ({
    // Get all financial goals with optional filtering
    getFinancialGoals: builder.query<FinancialGoal[], FinancialGoalFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.status && filters.status !== 'all') params.append('status', filters.status);
          if (filters.category) params.append('category', filters.category);
          if (filters.search) params.append('search', filters.search);
        }
        return {
          url: `/financial-goals?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['FinancialGoal'],
    }),

    // Get financial goal by ID
    getFinancialGoal: builder.query<FinancialGoal, number>({
      query: (id) => ({
        url: `/financial-goals/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: 'FinancialGoal', id }],
    }),

    // Get financial goal statistics
    getFinancialGoalStatistics: builder.query<FinancialGoalStatistics, void>({
      query: () => ({
        url: '/financial-goals/statistics',
        method: 'GET',
      }),
      providesTags: ['FinancialGoal'],
    }),

    // Create new financial goal
    createFinancialGoal: builder.mutation<FinancialGoal, CreateFinancialGoal>({
      query: (goal) => ({
        url: '/financial-goals',
        method: 'POST',
        body: goal,
      }),
      invalidatesTags: ['FinancialGoal'],
    }),

    // Update financial goal
    updateFinancialGoal: builder.mutation<FinancialGoal, { id: number; data: UpdateFinancialGoal }>({
      query: ({ id, data }) => ({
        url: `/financial-goals/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'FinancialGoal', id }, 'FinancialGoal'],
    }),

    // Delete financial goal
    deleteFinancialGoal: builder.mutation<{ success: boolean }, number>({
      query: (id) => ({
        url: `/financial-goals/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'FinancialGoal', id }, 'FinancialGoal'],
    }),

    // Allocate funds to a goal
    allocateToGoal: builder.mutation<FinancialGoal, { goalId: number; allocation: GoalAllocation }>({
      query: ({ goalId, allocation }) => ({
        url: `/financial-goals/${goalId}/allocate`,
        method: 'POST',
        body: allocation,
      }),
      invalidatesTags: (_result, _error, { goalId }) => [{ type: 'FinancialGoal', id: goalId }, 'FinancialGoal'],
    }),

    // Get goal progress history
    getGoalProgressHistory: builder.query<Array<{
      date: string;
      amount: number;
      action: 'allocation' | 'withdrawal';
      description?: string;
    }>, { goalId: number }>({
      query: ({ goalId }) => ({
        url: `/financial-goals/${goalId}/history`,
        method: 'GET',
      }),
      providesTags: (_result, _error, { goalId }) => [{ type: 'FinancialGoal', id: goalId }],
    }),

    // Mark goal as achieved
    markGoalAsAchieved: builder.mutation<FinancialGoal, number>({
      query: (goalId) => ({
        url: `/financial-goals/${goalId}/achieve`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, goalId) => [{ type: 'FinancialGoal', id: goalId }, 'FinancialGoal'],
    }),

    // Get upcoming goals (deadlines within 30 days)
    getUpcomingGoals: builder.query<FinancialGoal[], void>({
      query: () => ({
        url: '/financial-goals/upcoming',
        method: 'GET',
      }),
      providesTags: ['FinancialGoal'],
    }),
  }),
});

export const {
  useGetFinancialGoalsQuery,
  useGetFinancialGoalQuery,
  useGetFinancialGoalStatisticsQuery,
  useCreateFinancialGoalMutation,
  useUpdateFinancialGoalMutation,
  useDeleteFinancialGoalMutation,
  useAllocateToGoalMutation,
  useGetGoalProgressHistoryQuery,
  useMarkGoalAsAchievedMutation,
  useGetUpcomingGoalsQuery,
} = financialGoalsApi;