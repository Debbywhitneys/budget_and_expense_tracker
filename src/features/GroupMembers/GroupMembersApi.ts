import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { 
  GroupMember,
  InviteGroupMember,
  Group
} from '../../types/user/types';

export const groupMembersApi = createApi({
  reducerPath: 'groupMembersApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['GroupMember'],
  endpoints: (builder) => ({
    // Get all members for a group - matches backend endpoint GET /groups/:groupId/members
    getGroupMembers: builder.query<GroupMember[], number>({
      query: (groupId) => ({
        url: `/groups/${groupId}/members`,
        method: 'GET',
      }),
      providesTags: (_result, _error, groupId) => [
        { type: 'GroupMember', id: groupId }
      ],
    }),

    // Add member to group - matches backend endpoint POST /groups/:groupId/members
    addGroupMember: builder.mutation<GroupMember, { 
      groupId: number; 
      invite: InviteGroupMember & { adminUserId?: number }
    }>({
      query: ({ groupId, invite }) => ({
        url: `/groups/${groupId}/members${invite.adminUserId ? `?adminUserId=${invite.adminUserId}` : ''}`,
        method: 'POST',
        body: invite,
      }),
      invalidatesTags: (_result, _error, { groupId }) => [
        { type: 'GroupMember', id: groupId }
      ],
    }),

    // Update member role - matches backend endpoint PATCH /groups/:groupId/members/:memberId/role
    updateMemberRole: builder.mutation<GroupMember, {
      groupId: number;
      memberId: number;
      role: 'admin' | 'member';
      adminUserId?: number;
    }>({
      query: ({ groupId, memberId, role, adminUserId }) => ({
        url: `/groups/${groupId}/members/${memberId}/role${adminUserId ? `?adminUserId=${adminUserId}` : ''}`,
        method: 'PATCH',
        body: { role }, // Fixed: backend expects { role } not { newRole: role }
      }),
      invalidatesTags: (_result, _error, { groupId }) => [
        { type: 'GroupMember', id: groupId }
      ],
    }),

    // Remove member from group - matches backend endpoint DELETE /groups/:groupId/members/:memberId
    removeGroupMember: builder.mutation<{ message: string }, {
      groupId: number;
      memberId: number;
      adminUserId?: number;
    }>({
      query: ({ groupId, memberId, adminUserId }) => ({
        url: `/groups/${groupId}/members/${memberId}${adminUserId ? `?adminUserId=${adminUserId}` : ''}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { groupId }) => [
        { type: 'GroupMember', id: groupId }
      ],
    }),

    // Leave group - matches backend endpoint DELETE /groups/:groupId/leave
    leaveGroup: builder.mutation<{ message: string }, { 
      groupId: number; 
      userId: number; 
    }>({
      query: ({ groupId, userId }) => ({
        url: `/groups/${groupId}/leave?userId=${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['GroupMember'],
    }),

    // Check if user is member of group - matches backend endpoint GET /groups/:groupId/is-member/:userId
    checkMembership: builder.query<{ is_member: boolean }, { 
      groupId: number; 
      userId: number 
    }>({
      query: ({ groupId, userId }) => ({
        url: `/groups/${groupId}/is-member/${userId}`,
        method: 'GET',
      }),
    }),

    // Check if user is admin of group - matches backend endpoint GET /groups/:groupId/is-admin/:userId
    checkAdminStatus: builder.query<{ is_admin: boolean }, { 
      groupId: number; 
      userId: number 
    }>({
      query: ({ groupId, userId }) => ({
        url: `/groups/${groupId}/is-admin/${userId}`,
        method: 'GET',
      }),
    }),

    // Get user's groups - matches backend endpoint GET /groups/user/:userId
    getUserGroups: builder.query<Group[], number>({
      query: (userId) => ({
        url: `/groups/user/${userId}`,
        method: 'GET',
      }),
      providesTags: ['Group'],
    }),
  }),
});

export const {
  useGetGroupMembersQuery,
  useAddGroupMemberMutation,
  useUpdateMemberRoleMutation,
  useRemoveGroupMemberMutation,
  useLeaveGroupMutation,
  useCheckMembershipQuery,
  useCheckAdminStatusQuery,
  useGetUserGroupsQuery,
} = groupMembersApi;