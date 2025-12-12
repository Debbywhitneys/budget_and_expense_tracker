import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, Trash2, ExternalLink, X } from 'lucide-react';
import { useNotifications } from './NotificationsContext';
import  type { NotificationType, Notification } from '../../types/user/types';
import { formatDistanceToNow } from 'date-fns';

const NotificationBell: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<NotificationType | 'all' | 'unread'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    isLoading,
    isError,
  } = useNotifications();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredNotifications = React.useMemo(() => {
    if (filter === 'all') {
      return notifications;
    } else if (filter === 'unread') {
      return notifications.filter(n => !n.isRead);
    } else {
      return notifications.filter(n => n.type === filter);
    }
  }, [notifications, filter]);

  const getNotificationIcon = (type?: NotificationType | 'default') => {
    switch (type) {
      case 'budget_alert':
        return (
          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
            <span className="text-amber-600">⚠️</span>
          </div>
        );
      case 'bill_reminder':
        return (
          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
            <span className="text-blue-600">📅</span>
          </div>
        );
      case 'goal_milestone':
        return (
          <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
            <span className="text-green-600">🎯</span>
          </div>
        );
      case 'settlement_request':
        return (
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
            <span className="text-indigo-600">💰</span>
          </div>
        );
      case 'group_expense_created':
        return (
          <div className="w-8 h-8 rounded-lg bg-pink-100 flex items-center justify-center">
            <span className="text-pink-600">👥</span>
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
            <span className="text-gray-600">📢</span>
          </div>
        );
    }
  };

  const getNotificationColor = (type?: NotificationType | 'default') => {
    switch (type) {
      case 'budget_alert': return 'border-l-amber-500';
      case 'bill_reminder': return 'border-l-blue-500';
      case 'goal_milestone': return 'border-l-green-500';
      case 'settlement_request': return 'border-l-indigo-500';
      case 'group_expense_created': return 'border-l-pink-500';
      default: return 'border-l-gray-500';
    }
  };

const handleNotificationClick = async (notification: Notification) => {
if (!notification.isRead) {
  await markAsRead(notification.id);
}

if (notification.action_url) {
  window.open(notification.action_url, '_blank');
}

setIsOpen(false);
};

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Notification Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
      >
        <Bell className="w-5 h-5" />
        
        {/* Unread Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-gray-900">Notifications</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                  className="p-1.5 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Mark all as read"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={clearAll}
                  className="p-1.5 text-gray-500 hover:text-red-600"
                  title="Clear all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 text-gray-500 hover:text-gray-700"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* Filter Tabs */}
            <div className="flex gap-1 overflow-x-auto">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap ${
                  filter === 'all'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                All ({notifications.length})
              </button>
              {unreadCount > 0 && (
                <button
                  onClick={() => setFilter('unread')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap ${
                    filter === 'unread'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-red-50 text-red-700 hover:bg-red-100'
                  }`}
                >
                  Unread ({unreadCount})
                </button>
              )}
              <button
                onClick={() => setFilter('settlement_request')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap ${
                  filter === 'settlement_request'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Settlements
              </button>
              <button
                onClick={() => setFilter('budget_alert')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap ${
                  filter === 'budget_alert'
                    ? 'bg-amber-100 text-amber-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Alerts
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto">
            {isError ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                  <Bell className="w-8 h-8 text-red-400" />
                </div>
                <h4 className="text-gray-900 font-medium mb-1">Service Unavailable</h4>
                <p className="text-gray-500 text-sm">
                  Unable to load notifications. The service may be temporarily down.
                </p>
              </div>
            ) : isLoading ? (
              <div className="p-8 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-500">Loading notifications...</p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                  <Bell className="w-8 h-8 text-gray-400" />
                </div>
                <h4 className="text-gray-900 font-medium mb-1">No notifications</h4>
                <p className="text-gray-500 text-sm">
                  {filter === 'all'
                    ? "You're all caught up!"
                    : filter === 'unread'
                    ? "No unread notifications"
                    : `No ${filter.replace('_', ' ')} notifications`}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredNotifications.map((notification) => (
<div
  key={notification.id}
  className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
    !notification.isRead ? 'bg-blue-50/50' : ''
  } ${getNotificationColor(notification.type || 'default')} border-l-4`}
  onClick={() => handleNotificationClick(notification)}
>
  <div className="flex gap-3">
    {/* Icon */}
    {getNotificationIcon(notification.type || 'default')}
    
    {/* Content */}
    <div className="flex-1 min-w-0">
      <div className="flex items-start justify-between gap-2">
        <h4 className={`font-medium ${
          !notification.isRead ? 'text-gray-900' : 'text-gray-700'
        }`}>
          {notification.title}
        </h4>
        <div className="flex items-center gap-1">
          <span className="text-xs text-gray-500">
            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
          </span>
          {notification.action_url && (
            <ExternalLink className="w-3 h-3 text-gray-400" />
          )}
        </div>
      </div>
      
      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
        {notification.message}
      </p>
      
      {/* Actions */}
      <div className="mt-3 flex items-center gap-3">
        {!notification.isRead && (
          <span className="inline-flex items-center gap-1 text-xs text-blue-600">
            <div className="w-2 h-2 rounded-full bg-blue-600"></div>
            New
          </span>
        )}
        
        <div className="flex-1"></div>
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            markAsRead(notification.id);
          }}
          className="text-xs text-gray-500 hover:text-gray-700"
          title="Mark as read"
        >
          <Check className="w-3 h-3" />
        </button>
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteNotification(notification.id);
          }}
          className="text-xs text-gray-500 hover:text-red-600"
          title="Delete"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  </div>
</div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">
                {filteredNotifications.length} notification{filteredNotifications.length !== 1 ? 's' : ''}
              </span>
              <button
                onClick={() => {
                  // Navigate to full notifications page
                  window.location.href = '/notifications';
                }}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                View all
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;