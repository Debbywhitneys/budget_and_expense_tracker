import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import { toGroupWithRole } from '../../utils/typeGuards';
import type {
  Group as GroupType,
  CreateGroup as CreateGroupType,
  UpdateGroup as UpdateGroupType,
  GroupFilters,
  GroupMember,
  InviteGroupMember,
  GroupExpense,
  CreateGroupExpense,
  UpdateGroupExpense,
  GroupExpenseFilters,
  GroupSettlement,
  CreateGroupSettlement
} from '../../types/group';
import type {
  Group,
  CreateGroup,
  UpdateGroup,
  GroupWithRole
} from '../../types/user/types';

export const groupsApi = createApi({
  reducerPath: 'groupsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Group', 'GroupExpense'],
  endpoints: (builder) => ({
    // Get all groups with optional filtering
    getGroups: builder.query<Group[], GroupFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.role && filters.role !== 'all') params.append('role', filters.role);
          if (filters.search) params.append('search', filters.search);
        }
        return {
          url: `/groups?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Group'],
    }),

    // Get group by ID
    getGroup: builder.query<Group, number>({
      query: (id) => ({
        url: `/groups/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: 'Group', id }],
    }),

    // Create new group
    createGroup: builder.mutation<Group, CreateGroup>({
      query: (group) => ({
        url: '/groups',
        method: 'POST',
        body: group,
      }),
      invalidatesTags: ['Group'],
    }),

    // Update group
    updateGroup: builder.mutation<Group, { id: number; data: UpdateGroup }>({
      query: ({ id, data }) => ({
        url: `/groups/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Group', id }, 'Group'],
    }),

    // Delete group
    deleteGroup: builder.mutation<{ success: boolean }, number>({
      query: (id) => ({
        url: `/groups/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Group', id }, 'Group'],
    }),

    // Get group members
    getGroupMembers: builder.query<GroupMember[], number>({
      query: (groupId) => ({
        url: `/groups/${groupId}/members`,
        method: 'GET',
      }),
      providesTags: (_result, _error, groupId) => [{ type: 'Group', id: groupId }],
    }),

    // Invite member to group
    inviteGroupMember: builder.mutation<{ success: boolean; message: string }, { groupId: number; invite: InviteGroupMember }>({
      query: ({ groupId, invite }) => ({
        url: `/groups/${groupId}/members/invite`,
        method: 'POST',
        body: invite,
      }),
      invalidatesTags: (_result, _error, { groupId }) => [{ type: 'Group', id: groupId }],
    }),

    // Remove member from group
    removeGroupMember: builder.mutation<{ success: boolean }, { groupId: number; userId: number }>({
      query: ({ groupId, userId }) => ({
        url: `/groups/${groupId}/members/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { groupId }) => [{ type: 'Group', id: groupId }],
    }),

    // Update member role
    updateMemberRole: builder.mutation<{ success: boolean }, { groupId: number; userId: number; role: 'admin' | 'member' }>({
      query: ({ groupId, userId, role }) => ({
        url: `/groups/${groupId}/members/${userId}/role`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: (_result, _error, { groupId }) => [{ type: 'Group', id: groupId }],
    }),

    // Get group expenses
    getGroupExpenses: builder.query<GroupExpense[], { groupId: number; filters?: GroupExpenseFilters }>({
      query: ({ groupId, filters }) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.status && filters.status !== 'all') params.append('status', filters.status);
          if (filters.category) params.append('category', filters.category);
          if (filters.dateRange) params.append('dateRange', filters.dateRange);
          if (filters.search) params.append('search', filters.search);
        }
        return {
          url: `/groups/${groupId}/expenses?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: (_result, _error, { groupId }) => [{ type: 'GroupExpense', id: groupId }],
    }),

    // Create group expense
    createGroupExpense: builder.mutation<GroupExpense, { groupId: number; expense: CreateGroupExpense }>({
      query: ({ groupId, expense }) => ({
        url: `/groups/${groupId}/expenses`,
        method: 'POST',
        body: expense,
      }),
      invalidatesTags: (_result, _error, { groupId }) => [{ type: 'GroupExpense', id: groupId }, 'GroupExpense'],
    }),

    // Get group expense by ID
    getGroupExpense: builder.query<GroupExpense, { groupId: number; expenseId: number }>({
      query: ({ groupId, expenseId }) => ({
        url: `/groups/${groupId}/expenses/${expenseId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, { groupId, expenseId }) => [
        { type: 'GroupExpense', id: `${groupId}-${expenseId}` }
      ],
    }),

    // Update group expense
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

    // Delete group expense
    deleteGroupExpense: builder.mutation<{ success: boolean }, { groupId: number; expenseId: number }>({
      query: ({ groupId, expenseId }) => ({
        url: `/groups/${groupId}/expenses/${expenseId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { groupId, expenseId }) => [
        { type: 'GroupExpense', id: `${groupId}-${expenseId}` },
        { type: 'GroupExpense', id: groupId }
      ],
    }),

    // Export group expenses
    exportGroupExpenses: builder.mutation<Blob, { groupId: number; filters?: GroupExpenseFilters }>({
      query: ({ groupId, filters }) => ({
        url: `/groups/${groupId}/expenses/export`,
        method: 'POST',
        body: filters || {},
        responseHandler: (response) => response.blob(),
      }),
    }),

    // Get group settlements
    getGroupSettlements: builder.query<GroupSettlement[], number>({
      query: (groupId) => ({
        url: `/groups/${groupId}/settlements`,
        method: 'GET',
      }),
      providesTags: (_result, _error, groupId) => [{ type: 'Group', id: groupId }],
    }),

    // Create settlement
    createSettlement: builder.mutation<GroupSettlement, CreateGroupSettlement>({
      query: (settlement) => ({
        url: '/settlements',
        method: 'POST',
        body: settlement,
      }),
      invalidatesTags: (_result, _error, { group_id }) => [{ type: 'Group', id: group_id }],
    }),

    // Mark settlement as completed
    completeSettlement: builder.mutation<GroupSettlement, number>({
      query: (settlementId) => ({
        url: `/groups/settlements/${settlementId}/complete`,
        method: 'POST',
      }),
      invalidatesTags: ['Group'],
    }),

    // Get user's groups
    getUserGroups: builder.query<GroupWithRole[], number>({
      query: (userId) => ({
        url: `/groups/user/${userId}`,
        method: 'GET',
      }),
      providesTags: ['Group'],
      transformResponse: (response: Group[]) => {
        return response.map(group => toGroupWithRole(group));
      },
    }),

    // Leave group
    leaveGroup: builder.mutation<{ success: boolean; message: string }, number>({
      query: (groupId) => ({
        url: `/groups/${groupId}/leave`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Group'],
    }),

    // Get group statistics
    getGroupStatistics: builder.query<{
      total_groups: number;
      admin_groups: number;
      member_groups: number;
      total_spent: number;
      total_owed: number;
      pending_settlements: number;
    }, void>({
      query: () => ({
        url: '/groups/statistics',
        method: 'GET',
      }),
      providesTags: ['Group'],
    }),

    // Get group balances
    getGroupBalances: builder.query<Array<{
      user_id: number;
      net_balance: number;
    }>, number>({
      query: (groupId) => ({
        url: `/groups/${groupId}/balances`,
        method: 'GET',
      }),
      providesTags: (_result, _error, groupId) => [{ type: 'Group', id: groupId }],
    }),
  }),
});

export const {
  useGetGroupsQuery,
  useGetGroupStatisticsQuery,
  useGetGroupBalancesQuery,
  useGetUserGroupsQuery,
  useGetGroupQuery,
  useCreateGroupMutation,
  useUpdateGroupMutation,
  useDeleteGroupMutation,
  useLeaveGroupMutation,
  useGetGroupMembersQuery,
  useInviteGroupMemberMutation,
  useRemoveGroupMemberMutation,
  useUpdateMemberRoleMutation,
  useGetGroupExpensesQuery,
  useCreateGroupExpenseMutation,
  useGetGroupExpenseQuery,
  useUpdateGroupExpenseMutation,
  useDeleteGroupExpenseMutation,
  useExportGroupExpensesMutation,
  useGetGroupSettlementsQuery,
  useCreateSettlementMutation,
  useCompleteSettlementMutation,
} = groupsApi;