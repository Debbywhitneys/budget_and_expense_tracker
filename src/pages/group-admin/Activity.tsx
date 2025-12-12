import React from 'react';
import { Activity as ActivityIcon, UserPlus, DollarSign, Settings, Shield } from 'lucide-react';

const Activity: React.FC = () => {
  // Mock activity data - replace with actual API data
  const activities = [
    {
      id: '1',
      description: 'John Smith invited 2 new members',
      time: '2 hours ago',
      icon: <UserPlus className="w-4 h-4" />,
      color: 'bg-blue-100 text-blue-600',
      user: 'John Smith'
    },
    {
      id: '2',
      description: 'Budget "Entertainment" updated to $500',
      time: '3 hours ago',
      icon: <DollarSign className="w-4 h-4" />,
      color: 'bg-green-100 text-green-600',
      user: 'Emily Johnson'
    },
    {
      id: '3',
      description: 'Member permissions changed for Lisa Anderson',
      time: '5 hours ago',
      icon: <Shield className="w-4 h-4" />,
      color: 'bg-purple-100 text-purple-600',
      user: 'Admin'
    },
    {
      id: '4',
      description: 'Group settings updated',
      time: '1 day ago',
      icon: <Settings className="w-4 h-4" />,
      color: 'bg-orange-100 text-orange-600',
      user: 'John Smith'
    },
    {
      id: '5',
      description: 'Transaction added: "Grocery Shopping" -$156.89',
      time: '2 days ago',
      icon: <DollarSign className="w-4 h-4" />,
      color: 'bg-red-100 text-red-600',
      user: 'Emily Johnson'
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Activity</h1>
        <p className="text-gray-500">Monitor recent group activities and changes</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <ActivityIcon className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
          </div>
          
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 transition-colors">
                <div className={`w-10 h-10 ${activity.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                  {activity.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900">{activity.description}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-gray-500">by {activity.user}</p>
                    <span className="text-xs text-gray-400">•</span>
                    <p className="text-xs text-gray-400">{activity.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Activity;