import React, { createContext, useContext, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import {
  useGetNotificationsQuery, 
  useMarkAsReadMutation, 
  useDeleteNotificationMutation,
  useGetUnreadCountQuery 
} from '../../features/Notifications/NotificationsApi';
import type { Notification } from '../../types/user/types';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  showNotification: (notification: Omit<Notification, 'id' | 'user_id' | 'createdAt' | 'isRead' | 'readAt'>) => void;
  markAsRead: (id: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: number) => Promise<void>;
  clearAll: () => Promise<void>;
  isLoading: boolean;
  isError: boolean;
  refetchNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Fetch notifications and unread count with error handling
  const {
    data: notifications = [],
    isLoading,
    isError,
    error: notificationsError,
    refetch
  } = useGetNotificationsQuery(
    user?.user_id ? {} : undefined,
    {
      skip: !user?.user_id,
      pollingInterval: 30000,
    }
  );
  
  const { data: unreadCountData } = useGetUnreadCountQuery(
    undefined,
    {
      skip: !user?.user_id,
      pollingInterval: 30000,
    }
  );

  // Log errors for debugging and handle polling
  useEffect(() => {
    if (isError && notificationsError) {
      console.warn('Notifications API error:', notificationsError);
      console.log('This might be because the notifications endpoint is not implemented on the backend yet.');
    }
  }, [isError, notificationsError]);
  
  const [markAsReadMutation] = useMarkAsReadMutation();
  const [deleteNotificationMutation] = useDeleteNotificationMutation();

  const unreadCount = unreadCountData?.unread_count || 0;

  const markAsRead = useCallback(async (id: number) => {
    try {
      await markAsReadMutation(id).unwrap();
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }, [markAsReadMutation]);

  const showToastNotification = useCallback((notification: Notification) => {
    const getToastConfig = () => {
      const baseConfig = {
        duration: notification.type === 'settlement_request' ? 10000 : 5000,
        position: 'top-right' as const,
      };

      switch (notification.type) {
        case 'budget_alert':
          return {
            ...baseConfig,
            style: { background: '#fef3c7', borderColor: '#f59e0b' },
            icon: '⚠️',
          };
        case 'bill_reminder':
          return {
            ...baseConfig,
            style: { background: '#f0f9ff', borderColor: '#0ea5e9' },
            icon: '📅',
          };
        case 'goal_milestone':
          return {
            ...baseConfig,
            style: { background: '#f0fdf4', borderColor: '#10b981' },
            icon: '🎯',
          };
        case 'settlement_request':
          return {
            ...baseConfig,
            style: { background: '#eef2ff', borderColor: '#6366f1' },
            icon: '💰',
            action: {
              label: 'View',
              onClick: () => {
                if (notification.action_url) {
                  window.location.href = notification.action_url;
                }
              },
            },
          };
        case 'group_expense_created':
          return {
            ...baseConfig,
            style: { background: '#fdf2f8', borderColor: '#ec4899' },
            icon: '👥',
          };
        default:
          return baseConfig;
      }
    };

    const config = getToastConfig();
    
    toast(notification.title || 'Notification', {
      description: notification.message,
      ...config,
      action: notification.action_url ? {
        label: 'View',
        onClick: () => {
          if (notification.action_url) {
            window.location.href = notification.action_url;
          }
        },
      } : undefined,
      onDismiss: () => {
        // Auto-mark as read when dismissed
        markAsRead(notification.id);
      },
    });
  }, [markAsRead]);

  // Auto-show new notifications as toasts
  useEffect(() => {
    const unreadNotifications = notifications.filter(n => 
      !n.isRead && new Date(n.createdAt) > new Date(Date.now() - 30000)
    );
    
    unreadNotifications.forEach(notification => {
      if (notification.isRead) return;
      
      showToastNotification(notification);
    });
  }, [notifications]);

  const showNotification = useCallback((notificationData: Omit<Notification, 'id' | 'user_id' | 'createdAt' | 'isRead' | 'readAt'>) => {
    // This function is for showing immediate notifications from the frontend
    const tempNotification: Notification = {
      id: Date.now(), // Temporary ID
      user_id: user?.user_id || 0,
      ...notificationData,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    showToastNotification(tempNotification);
    
    // In a real app, you would also send this to the backend via API
    // createNotificationMutation(notificationData);
  }, [user]);

  const markAllAsRead = useCallback(async () => {
    try {
      // Use the batch API endpoint for efficiency
      // This would require adding markAllAsRead to the context
      const unreadIds = notifications.filter(n => !n.isRead).map(n => n.id);
      await Promise.all(unreadIds.map(id => markAsReadMutation(id).unwrap()));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  }, [notifications, markAsReadMutation]);

  const deleteNotification = useCallback(async (id: number) => {
    try {
      await deleteNotificationMutation(id).unwrap();
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  }, [deleteNotificationMutation]);

  const clearAll = useCallback(async () => {
    try {
      const allIds = notifications.map(n => n.id);
      await Promise.all(allIds.map(id => deleteNotificationMutation(id).unwrap()));
    } catch (error) {
      console.error('Failed to clear all notifications:', error);
    }
  }, [notifications, deleteNotificationMutation]);

  const refetchNotifications = useCallback(() => {
    refetch();
  }, [refetch]);

  const value = {
    notifications,
    unreadCount,
    showNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    isLoading,
    isError,
    refetchNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};