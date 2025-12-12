import React from 'react';
import AdminGuard from '../../components/group-admin/AdminGuard';

interface SettingsProps {
  onDeleteGroup: () => void;
  groupId?: number;
}

const SettingsContent: React.FC<SettingsProps> = ({ onDeleteGroup }) => {
  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Settings</h1>
        <p className="text-gray-500">Manage group settings and preferences</p>
      </div>

      <div className="space-y-6">
        {/* Group Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">Group Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Group Name</label>
              <input
                type="text"
                defaultValue="Family Budget Group"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                defaultValue="Manage your group finances and members"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">Notifications</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900">Transaction Alerts</div>
                <div className="text-sm text-gray-500">Get notified when new transactions are added</div>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 text-indigo-500 rounded" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900">Budget Warnings</div>
                <div className="text-sm text-gray-500">Receive alerts when budgets reach 80%</div>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 text-indigo-500 rounded" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900">Member Activity</div>
                <div className="text-sm text-gray-500">Get updates on member actions</div>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 text-indigo-500 rounded" />
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">Danger Zone</h3>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-gray-900">Delete Group</div>
              <div className="text-sm text-gray-500">Permanently delete this group and all its data</div>
            </div>
            <button
              onClick={onDeleteGroup}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              Delete Group
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Settings: React.FC<SettingsProps> = (props) => {
  // Get current user ID (you may need to adjust this based on your auth setup)
  const currentUserId = 1;

  return (
    <AdminGuard 
      groupId={props.groupId || 1} 
      userId={currentUserId}
      showLoading={true}
    >
      <SettingsContent {...props} />
    </AdminGuard>
  );
};

export default Settings;