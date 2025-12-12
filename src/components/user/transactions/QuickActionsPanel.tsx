import React, { useState } from 'react';
import {
  Plus,
  RefreshCw,
  Target,
  PieChart,
  Users,
  BarChart3
} from 'lucide-react';
import GroupExpenseModal from '../../group-admin/GroupExpenseModal';

import type { User, Account, Category, Group } from '../../../types/user/types';

interface QuickActionsPanelProps {
  onTransactionAdd: () => void;
  onRefresh: () => void;
  // Additional props for modal functionality
  accounts?: Account[];
  categories?: Category[];
  user?: User;
  groups?: Group[];
  currentUserId?: number;
}

const QuickActionsPanel: React.FC<QuickActionsPanelProps> = ({
  onTransactionAdd,
  onRefresh,
  accounts = [],
  categories = [],
  user,
  groups = [],
  currentUserId = 1
}) => {
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showSplitModal, setShowSplitModal] = useState(false);
  const [showReportsModal, setShowReportsModal] = useState(false);

  const quickActions = [
    {
      icon: Plus,
      label: 'Add Transaction',
      description: 'Record income or expense',
      color: 'bg-blue-500',
      onClick: onTransactionAdd
    },
    {
      icon: Target,
      label: 'Set Goal',
      description: 'Create financial goal',
      color: 'bg-green-500',
      onClick: () => setShowGoalModal(true)
    },
    {
      icon: PieChart,
      label: 'Create Budget',
      description: 'Plan your spending',
      color: 'bg-purple-500',
      onClick: () => setShowBudgetModal(true)
    },
    {
      icon: Users,
      label: 'Split Expense',
      description: 'Share costs with friends',
      color: 'bg-yellow-500',
      onClick: () => setShowSplitModal(true)
    },
    {
      icon: RefreshCw,
      label: 'Refresh Data',
      description: 'Sync latest updates',
      color: 'bg-gray-500',
      onClick: onRefresh
    },
    {
      icon: BarChart3,
      label: 'View Reports',
      description: 'Analytics & insights',
      color: 'bg-indigo-500',
      onClick: () => setShowReportsModal(true)
    }
  ];

  return (
    <div className="bg-gradient-to-r from-gray-50 to-blue-50 border border-gray-200 rounded-2xl p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className="bg-white rounded-xl p-4 border border-gray-200 hover:border-blue-200 hover:shadow-md transition-all group"
          >
            <div className={`${action.color} w-12 h-12 rounded-lg flex items-center justify-center mb-3 group-hover:scale-105 transition-transform`}>
              <action.icon className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <div className="font-semibold text-gray-900 text-sm">{action.label}</div>
              <div className="text-gray-500 text-xs mt-1">{action.description}</div>
            </div>
          </button>
        ))}
      </div>
      
      {/* Modals for each action */}
      {showGoalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Create Financial Goal</h3>
                <button
                  onClick={() => setShowGoalModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              <p className="text-gray-600 mb-4">Goal creation modal would go here</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowGoalModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg">
                  Create Goal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showBudgetModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Create Budget</h3>
                <button
                  onClick={() => setShowBudgetModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              <p className="text-gray-600 mb-4">Budget creation modal would go here</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowBudgetModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg">
                  Create Budget
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSplitModal && groups.length > 0 && (
        <GroupExpenseModal
          isOpen={showSplitModal}
          onClose={() => setShowSplitModal(false)}
          onSubmit={async (data) => {
            console.log('Split expense:', data);
            setShowSplitModal(false);
          }}
          groupId={groups[0]?.id || 1}
          groupMembers={[]} // TODO: Replace with actual group members data
          currentUserId={currentUserId}
          isLoading={false}
        />
      )}

      {showReportsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Reports & Analytics</h3>
                <button
                  onClick={() => setShowReportsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              <p className="text-gray-600 mb-4">Reports view would go here</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowReportsModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuickActionsPanel;