import React, { useState } from 'react';
import { Bell, Trash2, Search, Clock, CheckCircle, AlertCircle, Target, Users, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { 
  useGetNotificationsQuery, 
  useMarkAllAsReadMutation,
  useMarkAsReadMutation,
  useDeleteNotificationMutation
} from '../../features/Notifications/NotificationsApi';
import { NotificationType } from '../../types/user/types';

const NotificationsPage: React.FC = () => {
  const [filter, setFilter] = useState<NotificationType | 'all' | 'unread'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNotifications, setSelectedNotifications] = useState<number[]>([]);
  
  const {
    data: notifications = [],
    isLoading,
    isError,
    error,
    refetch: refetchNotifications
  } = useGetNotificationsQuery();
  const [markAllAsRead] = useMarkAllAsReadMutation();
  const [markAsRead] = useMarkAsReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    // Type filter
    if (filter === 'unread' && notification.isRead) return false;
    if (filter !== 'all' && filter !== 'unread' && notification.type !== filter) return false;
    
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        notification.title?.toLowerCase().includes(query) ||
        notification.message?.toLowerCase().includes(query) ||
        notification.type?.toLowerCase().includes(query)
      );
    }
    
    return true;
  });

  const getTypeIcon = (type?: NotificationType) => {
    switch (type) {
      case 'budget_alert': return <AlertCircle className="w-4 h-4" />;
      case 'bill_reminder': return <Clock className="w-4 h-4" />;
      case 'goal_milestone': return <Target className="w-4 h-4" />;
      case 'settlement_request': return <DollarSign className="w-4 h-4" />;
      case 'group_expense_created': return <Users className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type?: NotificationType) => {
    switch (type) {
      case 'budget_alert': return 'bg-amber-100 text-amber-700';
      case 'bill_reminder': return 'bg-blue-100 text-blue-700';
      case 'goal_milestone': return 'bg-green-100 text-green-700';
      case 'settlement_request': return 'bg-indigo-100 text-indigo-700';
      case 'group_expense_created': return 'bg-pink-100 text-pink-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleBulkMarkAsRead = async () => {
    try {
      await markAllAsRead().unwrap();
      toast.success(`${selectedNotifications.length} notifications marked as read`);
      setSelectedNotifications([]);
    } catch (error) {
      toast.error('Failed to mark notifications as read');
    }
  };

  const handleBulkDelete = async () => {
    try {
      await Promise.all(
        selectedNotifications.map(id => deleteNotification(id).unwrap())
      );
      toast.success(`${selectedNotifications.length} notifications deleted`);
      setSelectedNotifications([]);
    } catch (error) {
      toast.error('Failed to delete notifications');
    }
  };

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await markAsRead(notificationId).unwrap();
      toast.success('Notification marked as read');
      refetchNotifications();
    } catch (error) {
      toast.error('Failed to mark notification as read');
    }
  };

  const handleDeleteNotification = async (notificationId: number) => {
    try {
      await deleteNotification(notificationId).unwrap();
      toast.success('Notification deleted');
      refetchNotifications();
    } catch (error) {
      toast.error('Failed to delete notification');
    }
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear all notifications? This action cannot be undone.')) {
      try {
        // Delete all notifications one by one
        await Promise.all(
          notifications.map(notification => deleteNotification(notification.id).unwrap())
        );
        toast.success('All notifications cleared');
        refetchNotifications();
      } catch (error) {
        toast.error('Failed to clear all notifications');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
            <p className="text-gray-500 mt-1">Stay updated with your financial activities</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                refetchNotifications();
                toast.success('Notifications refreshed');
              }}
              className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
              title="Refresh"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            
            <button
              onClick={() => markAllAsRead()}
              disabled={unreadCount === 0}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCircle className="w-4 h-4" />
              Mark all as read
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Total Notifications</span>
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Bell className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900">{notifications.length}</div>
            </div>
            
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Unread</span>
                <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
                  <span className="text-red-600">📩</span>
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900">{unreadCount}</div>
            </div>
            
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Settlement Requests</span>
                <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-indigo-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900">
                {notifications.filter(n => n.type === 'settlement_request').length}
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Budget Alerts</span>
                <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900">
                {notifications.filter(n => n.type === 'budget_alert').length}
              </div>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search notifications..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              
              {/* Filter Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filter === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All
                </button>
                
                {unreadCount > 0 && (
                  <button
                    onClick={() => setFilter('unread')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      filter === 'unread'
                        ? 'bg-red-100 text-red-700 border border-red-200'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Unread ({unreadCount})
                  </button>
                )}
                
                <button
                  onClick={() => setFilter('settlement_request')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filter === 'settlement_request'
                      ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Settlements
                </button>
                
                <button
                  onClick={() => setFilter('budget_alert')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filter === 'budget_alert'
                      ? 'bg-amber-100 text-amber-700 border border-amber-200'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Alerts
                </button>
                
                <button
                  onClick={() => setFilter('bill_reminder')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filter === 'bill_reminder'
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Reminders
                </button>
              </div>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedNotifications.length > 0 && (
            <div className="mb-4 bg-white rounded-xl p-4 border border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-gray-700">
                  {selectedNotifications.length} selected
                </span>
                <button
                  onClick={handleBulkMarkAsRead}
                  className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100"
                >
                  Mark as read
                </button>
                <button
                  onClick={handleBulkDelete}
                  className="px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
              <button
                onClick={() => setSelectedNotifications([])}
                className="text-gray-500 hover:text-gray-700"
              >
                Clear selection
              </button>
            </div>
          )}

          {/* Notifications List */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            {isError ? (
              <div className="p-12 text-center">
                <AlertCircle className="w-16 h-16 text-red-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">Unable to load notifications</h3>
                <p className="text-gray-600 mb-4">
                  The notifications service is currently unavailable. This might be because the backend endpoint is not yet implemented.
                </p>
                <button
                  onClick={() => refetchNotifications()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Try Again
                </button>
              </div>
            ) : isLoading ? (
              <div className="p-12 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-500">Loading notifications...</p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="p-12 text-center">
                <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">No notifications found</h3>
                <p className="text-gray-600">
                  {searchQuery || filter !== 'all'
                    ? 'No notifications match your current filters.'
                    : "You don't have any notifications yet."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-6 hover:bg-gray-50 transition-colors ${
                      !notification.isRead ? 'bg-blue-50/30' : ''
                    }`}
                  >
                    <div className="flex gap-4">
                      {/* Checkbox for selection */}
                      <div className="pt-1">
                        <input
                          type="checkbox"
                          checked={selectedNotifications.includes(notification.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedNotifications(prev => [...prev, notification.id]);
                            } else {
                              setSelectedNotifications(prev => prev.filter(id => id !== notification.id));
                            }
                          }}
                          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </div>
                      
                      {/* Icon */}
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getTypeColor(notification.type)}`}>
                        {getTypeIcon(notification.type)}
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <h3 className={`text-lg font-semibold ${
                                !notification.isRead ? 'text-gray-900' : 'text-gray-700'
                              }`}>
                                {notification.title}
                              </h3>
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTypeColor(notification.type)}`}>
                                {notification.type?.replace('_', ' ') || 'notification'}
                              </span>
                            </div>
                            
                            <p className="text-gray-600 mb-3">
                              {notification.message}
                            </p>
                            
                            {/* Timestamp */}
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span>{format(new Date(notification.createdAt), 'MMM d, yyyy h:mm a')}</span>
                              {!notification.isRead && (
                                <span className="inline-flex items-center gap-1 text-blue-600">
                                  <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                                  Unread
                                </span>
                              )}
                            </div>
                          </div>
                          
                          {/* Actions */}
                          <div className="flex items-center gap-2 ml-4">
                            {!notification.isRead && (
                              <button
                                onClick={() => handleMarkAsRead(notification.id)}
                                className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-gray-100"
                                title="Mark as read"
                              >
                                <CheckCircle className="w-5 h-5" />
                              </button>
                            )}
                            
                            {notification.action_url && (
                              <a
                                href={notification.action_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-gray-100"
                                title="View"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                              </a>
                            )}
                            
                            <button
                              onClick={() => handleDeleteNotification(notification.id)}
                              className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-100"
                              title="Delete"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Clear All Button */}
          {filteredNotifications.length > 0 && (
            <div className="mt-6 text-center">
              <button
                onClick={handleClearAll}
                className="px-6 py-2 text-gray-600 hover:text-red-600 font-medium"
              >
                Clear all notifications
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;