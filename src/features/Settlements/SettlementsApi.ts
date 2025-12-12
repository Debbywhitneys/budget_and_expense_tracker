import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { 
  GroupSettlement,
  CreateGroupSettlement 
} from '../../types/group-admin/group-admin';

export const settlementsApi = createApi({
  reducerPath: 'settlementsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Settlement'],
  endpoints: (builder) => ({
    // Create new settlement
    createSettlement: builder.mutation<GroupSettlement, CreateGroupSettlement>({
      query: (settlement) => ({
        url: '/settlements',
        method: 'POST',
        body: settlement,
      }),
      invalidatesTags: ['Settlement'],
    }),

    // Get settlements for a specific group
    getGroupSettlements: builder.query<GroupSettlement[], number>({
      query: (groupId) => ({
        url: `/settlements/group/${groupId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, groupId) => [
        { type: 'Settlement', id: groupId }
      ],
    }),

    // Get settlements for a specific user in a group
    getUserGroupSettlements: builder.query<GroupSettlement[], { 
      userId: number; 
      groupId: number 
    }>({
      query: ({ userId, groupId }) => ({
        url: `/settlements/user/${userId}/group/${groupId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, { groupId }) => [
        { type: 'Settlement', id: groupId }
      ],
    }),

    // Get settlement history
    getSettlementHistory: builder.query<GroupSettlement[], {
      groupId?: number;
      userId?: number;
      status?: 'pending' | 'completed' | 'all';
      limit?: number;
    }>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.groupId) searchParams.append('groupId', params.groupId.toString());
        if (params.userId) searchParams.append('userId', params.userId.toString());
        if (params.status && params.status !== 'all') searchParams.append('status', params.status);
        if (params.limit) searchParams.append('limit', params.limit.toString());
        
        return {
          url: `/settlements/history?${searchParams.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Settlement'],
    }),

    // Get specific settlement by ID
    getSettlement: builder.query<GroupSettlement, number>({
      query: (settlementId) => ({
        url: `/settlements/${settlementId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, settlementId) => [
        { type: 'Settlement', id: settlementId }
      ],
    }),

    // Update settlement
    updateSettlement: builder.mutation<GroupSettlement, { 
      settlementId: number; 
      data: {
        amount?: number;
        description?: string;
        status?: 'pending' | 'completed';
      }
    }>({
      query: ({ settlementId, data }) => ({
        url: `/settlements/${settlementId}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, settlementId) => [
        { type: 'Settlement', id: settlementId.settlementId }
      ],
    }),

    // Mark settlement as completed
    completeSettlement: builder.mutation<GroupSettlement, {
      settlementId: number;
      completedAt?: string;
    }>({
      query: ({ settlementId, completedAt }) => ({
        url: `/settlements/${settlementId}/complete`,
        method: 'POST',
        body: { completed_at: completedAt },
      }),
      invalidatesTags: (_result, _error, settlementId) => [
        { type: 'Settlement', id: settlementId.settlementId }
      ],
    }),

    // Delete settlement
    deleteSettlement: builder.mutation<{ success: boolean }, number>({
      query: (settlementId) => ({
        url: `/settlements/${settlementId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, settlementId) => [
        { type: 'Settlement', id: settlementId }
      ],
    }),

    // Get settlement statistics
    getSettlementStats: builder.query<{
      total_settlements: number;
      pending_settlements: number;
      completed_settlements: number;
      total_pending_amount: number;
      total_completed_amount: number;
      average_settlement_amount: number;
      your_owe_amount: number;
      owed_to_you_amount: number;
    }, number | void>({
      query: (groupId) => ({
        url: groupId ? `/settlements/stats/${groupId}` : '/settlements/stats',
        method: 'GET',
      }),
      providesTags: ['Settlement'],
    }),

    // Get suggested settlements (for balancing group)
    getSuggestedSettlements: builder.query<Array<{
      from_user_id: number;
      from_user_name: string;
      to_user_id: number;
      to_user_name: string;
      amount: number;
      reason: string;
    }>, number>({
      query: (groupId) => ({
        url: `/settlements/suggestions/${groupId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, groupId) => [
        { type: 'Settlement', id: groupId }
      ],
    }),

    // Batch create settlements
    batchCreateSettlements: builder.mutation<{ 
      success: boolean; 
      created_settlements: GroupSettlement[];
      failed_settlements: Array<{
        error: string;
        settlement_data: CreateGroupSettlement;
      }>;
    }, CreateGroupSettlement[]>({
      query: (settlements) => ({
        url: '/settlements/batch',
        method: 'POST',
        body: { settlements },
      }),
      invalidatesTags: ['Settlement'],
    }),

    // Get settlement reminders
    getSettlementReminders: builder.query<Array<{
      settlement_id: number;
      amount: number;
      from_user: string;
      to_user: string;
      days_overdue: number;
      group_name: string;
    }>, void>({
      query: () => ({
        url: '/settlements/reminders',
        method: 'GET',
      }),
      providesTags: ['Settlement'],
    }),

    // Mark reminder as sent
    markReminderSent: builder.mutation<{ success: boolean }, number>({
      query: (settlementId) => ({
        url: `/settlements/${settlementId}/reminder-sent`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, settlementId) => [
        { type: 'Settlement', id: settlementId }
      ],
    }),

    // Get payment methods for settlements
    getPaymentMethods: builder.query<Array<{
      id: string;
      name: string;
      type: 'bank_transfer' | 'paypal' | 'venmo' | 'cash' | 'other';
      details?: string;
    }>, void>({
      query: () => ({
        url: '/settlements/payment-methods',
        method: 'GET',
      }),
    }),

    // Record payment for settlement
    recordPayment: builder.mutation<GroupSettlement, {
      settlementId: number;
      paymentMethod: string;
      transactionId?: string;
      notes?: string;
    }>({
      query: ({ settlementId, paymentMethod, transactionId, notes }) => ({
        url: `/settlements/${settlementId}/record-payment`,
        method: 'POST',
        body: { payment_method: paymentMethod, transaction_id: transactionId, notes },
      }),
      invalidatesTags: (_result, _error, settlementId) => [
        { type: 'Settlement', id: settlementId.settlementId }
      ],
    }),

    // Get settlement activity/audit log
    getSettlementActivity: builder.query<Array<{
      id: string;
      action: string;
      settlement_id: number;
      performed_by: string;
      details: string;
      timestamp: string;
    }>, number>({
      query: (groupId) => ({
        url: `/settlements/activity/${groupId}`,
        method: 'GET',
      }),
    }),
  }),
});

export const {
  useCreateSettlementMutation,
  useGetGroupSettlementsQuery,
  useGetUserGroupSettlementsQuery,
  useGetSettlementHistoryQuery,
  useGetSettlementQuery,
  useUpdateSettlementMutation,
  useCompleteSettlementMutation,
  useDeleteSettlementMutation,
  useGetSettlementStatsQuery,
  useGetSuggestedSettlementsQuery,
  useBatchCreateSettlementsMutation,
  useGetSettlementRemindersQuery,
  useMarkReminderSentMutation,
  useGetPaymentMethodsQuery,
  useRecordPaymentMutation,
  useGetSettlementActivityQuery,
} = settlementsApi;