import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type {
  Notification,
  UnreadCountResponse,
  MarkAllAsReadResponse
} from '../../types/user/types';

export const notificationsApi = createApi({
  reducerPath: 'notificationsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Notifications'],
  endpoints: (builder) => ({
    // GET /api/notifications - Get notifications with optional unread_only filter
    getNotifications: builder.query<Notification[], { unread_only?: boolean } | void>({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.unread_only) {
          queryParams.append('unread_only', 'true');
        }
        return {
          url: `/notifications${queryParams.toString() ? `?${queryParams.toString()}` : ''}`,
          method: 'GET',
        };
      },
      transformResponse: (response: Notification[]) =>
        response.map(notification => ({
          ...notification,
          // Ensure dates are properly handled
          createdAt: new Date(notification.createdAt).toISOString(),
          readAt: notification.readAt ? new Date(notification.readAt).toISOString() : undefined,
        })),
      providesTags: ['Notifications'],
    }),
    
    // GET /api/notifications/unread-count - Get unread notifications count
    getUnreadCount: builder.query<UnreadCountResponse, void>({
      query: () => ({
        url: '/notifications/unread-count',
        method: 'GET',
      }),
      providesTags: ['Notifications'],
    }),
    
    // PATCH /api/notifications/:id/read - Mark notification as read
    markAsRead: builder.mutation<Notification, number>({
      query: (notificationId) => ({
        url: `/notifications/${notificationId}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),
    
    // PATCH /api/notifications/read-all - Mark all notifications as read
    markAllAsRead: builder.mutation<MarkAllAsReadResponse, void>({
      query: () => ({
        url: '/notifications/read-all',
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),
    
    // DELETE /api/notifications/:id - Delete notification
    deleteNotification: builder.mutation<{ message: string }, number>({
      query: (notificationId) => ({
        url: `/notifications/${notificationId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Notifications'],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
} = notificationsApi;