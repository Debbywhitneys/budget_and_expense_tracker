import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, ArrowLeftRight, Building2, PieChart, Target, Users, TrendingUp, Settings, Bell } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import NotificationBell from '../components/user/NotificationbeBell';

const UserDashboardLayout: React.FC = () => {
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname === path;
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/dashboard' },
    { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight, path: '/dashboard/transactions' },
    { id: 'accounts', label: 'Accounts', icon: Building2, path: '/dashboard/accounts' },
    { id: 'budgets', label: 'Budgets', icon: PieChart, path: '/dashboard/budgets' },
    { id: 'goals', label: 'Financial Goals', icon: Target, path: '/dashboard/goals' },
    { id: 'groups', label: 'Groups', icon: Users, path: '/dashboard/groups' },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp, path: '/dashboard/analytics' },
    { id: 'notifications', label: 'Notifications', icon: Bell, path: '/dashboard/notifications' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/dashboard/settings' }
  ];

  // Generate initials from user name
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">FinanceHub</span>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-4">
          {menuItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
                isActive(item.path)
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold">
                {user ? getInitials(user.fullName || '') : 'U'}
              </span>
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-gray-900">{user?.fullName || 'User'}</div>
              <div className="text-xs text-gray-500">{user?.email || 'user@example.com'}</div>
            </div>
          </div>
          {/* Notification Bell */}
          <div className="flex justify-center">
            <NotificationBell />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
};

export default UserDashboardLayout;