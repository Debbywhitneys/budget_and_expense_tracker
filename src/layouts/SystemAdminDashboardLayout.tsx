import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Users, Group, BarChart3, Activity, Settings, Shield } from 'lucide-react';

const SystemAdminDashboardLayout: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">System Admin</span>
        </div>

        <nav className="flex-1 px-3 py-4">
          <div className="space-y-1">
            <Link 
              to="/system-admin"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/system-admin') 
                  ? 'text-red-600 bg-red-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span>Platform Overview</span>
            </Link>
            <Link 
              to="/system-admin/users"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/system-admin/users') 
                  ? 'text-red-600 bg-red-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Users</span>
            </Link>
            <Link 
              to="/system-admin/groups"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/system-admin/groups') 
                  ? 'text-red-600 bg-red-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Group className="w-5 h-5" />
              <span>Groups</span>
            </Link>
            <Link 
              to="/system-admin/activity"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/system-admin/activity') 
                  ? 'text-red-600 bg-red-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Activity className="w-5 h-5" />
              <span>System Activity</span>
            </Link>
            <Link 
              to="/system-admin/tools"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${
                isActive('/system-admin/tools') 
                  ? 'text-red-600 bg-red-50' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span>Admin Tools</span>
            </Link>
          </div>

          <div className="mt-8">
            <div className="px-3 mb-2">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">System</span>
            </div>
            <div className="space-y-1">
              <a href="#" className="flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-gray-50 rounded-lg">
                <Settings className="w-5 h-5" />
                <span>System Settings</span>
              </a>
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white font-semibold">
              SA
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-900 truncate">System Admin</div>
              <div className="text-xs text-gray-500 truncate">admin@system.com</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default SystemAdminDashboardLayout;