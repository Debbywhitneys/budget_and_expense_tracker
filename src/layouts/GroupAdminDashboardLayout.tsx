import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Users, CreditCard, PieChart, Activity, Settings, Shield } from 'lucide-react';
import NotificationBell from '../components/user/NotificationbeBell';

interface GroupAdminDashboardLayoutProps {
  children: React.ReactNode;
}

const GroupAdminDashboardLayout: React.FC<GroupAdminDashboardLayoutProps> = ({ children }) => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">Group Admin</span>
        </div>

        <nav className="flex-1 px-3 py-4">
          <div className="space-y-1">
            <Link 
              to="/group-admin"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/group-admin') 
                  ? 'text-purple-600 bg-purple-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Activity className="w-5 h-5" />
              <span>Overview</span>
            </Link>
            <Link 
              to="/group-admin/members"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/group-admin/members') 
                  ? 'text-purple-600 bg-purple-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Members</span>
            </Link>
            <Link 
              to="/group-admin/groups"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/group-admin/groups') 
                  ? 'text-purple-600 bg-purple-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Shield className="w-5 h-5" />
              <span>Groups</span>
            </Link>
            <Link 
              to="/group-admin/accounts"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/group-admin/accounts') 
                  ? 'text-purple-600 bg-purple-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <CreditCard className="w-5 h-5" />
              <span>Accounts</span>
            </Link>
            <Link 
              to="/group-admin/transactions"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/group-admin/transactions') 
                  ? 'text-purple-600 bg-purple-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <CreditCard className="w-5 h-5" />
              <span>Transactions</span>
            </Link>
            <Link 
              to="/group-admin/budgets"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/group-admin/budgets') 
                  ? 'text-purple-600 bg-purple-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <PieChart className="w-5 h-5" />
              <span>Budgets</span>
            </Link>
            <Link 
              to="/group-admin/reports"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/group-admin/reports') 
                  ? 'text-purple-600 bg-purple-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <PieChart className="w-5 h-5" />
              <span>Reports</span>
            </Link>
            <Link 
              to="/group-admin/activity"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/group-admin/activity') 
                  ? 'text-purple-600 bg-purple-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Activity className="w-5 h-5" />
              <span>Activity</span>
            </Link>
          </div>

          <div className="mt-8">
            <div className="px-3 mb-2">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Management</span>
            </div>
            <div className="space-y-1">
              <Link 
                to="/group-admin/permissions"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                  isActive('/group-admin/permissions') 
                    ? 'text-purple-600 bg-purple-50' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Settings className="w-5 h-5" />
                <span>Permissions</span>
              </Link>
              <Link 
                to="/group-admin/settings"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                  isActive('/group-admin/settings') 
                    ? 'text-purple-600 bg-purple-50' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Settings className="w-5 h-5" />
                <span>Settings</span>
              </Link>
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
              GA
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-900 truncate">Group Admin</div>
              <div className="text-xs text-gray-500 truncate">admin@group.com</div>
            </div>
          </div>
          {/* Notification Bell */}
          <div className="flex justify-center">
            <NotificationBell />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default GroupAdminDashboardLayout;