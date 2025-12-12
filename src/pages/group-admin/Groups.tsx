import React from 'react';
import { Users, Plus } from 'lucide-react';
import AdminGuard from '../../components/group-admin/AdminGuard';

const GroupsContent: React.FC = () => {
  // Mock data - replace with actual group data
  const groups = [
    { id: '1', name: 'Family Budget', members: 6, balance: 12450, color: 'bg-blue-500' },
    { id: '2', name: 'Roommates', members: 4, balance: 3420, color: 'bg-green-500' },
    { id: '3', name: 'Vacation Fund', members: 8, balance: 8950, color: 'bg-purple-500' },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Groups</h1>
          <p className="text-gray-500">View and switch between multiple groups</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors">
          <Plus className="w-4 h-4" />
          Create Group
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groups.map((group) => (
          <div key={group.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center gap-4 mb-4">
              <div className={`w-12 h-12 ${group.color} rounded-xl flex items-center justify-center text-white font-bold text-lg`}>
                {group.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{group.name}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Users className="w-4 h-4" />
                  <span>{group.members} members</span>
                </div>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <div className="text-sm text-gray-500">Group Balance</div>
                <div className="text-2xl font-bold text-gray-900">
                  ${group.balance.toLocaleString()}
                </div>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Groups: React.FC = () => {
  // Get current user ID (you may need to adjust this based on your auth setup)
  const currentUserId = 1;
  const groupId = 1; // Default group ID for now

  return (
    <AdminGuard 
      groupId={groupId} 
      userId={currentUserId}
      showLoading={true}
    >
      <GroupsContent />
    </AdminGuard>
  );
};

export default Groups;