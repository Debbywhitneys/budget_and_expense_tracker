import React from 'react';
import {
  Users,
  ArrowLeftRight,
  Target,
  FileText,
  Plus,
  UserPlus,
  Settings,
  ShoppingCart,
  Zap,
  Home,
  Bell,
  ChevronRight,
  Loader2,
  Wifi,
  AlertCircle
} from 'lucide-react';
import type { Page, Budget } from '../../types/group-admin/group-admin';
import BudgetCard from '../../components/group-admin/BudgetCard';
import AdminGuard from '../../components/group-admin/AdminGuard';
import { useGetGroupExpensesQuery, useGetGroupExpenseStatsQuery } from '../../features/GroupExpenses/GroupExpensesApi';
import { useGetGroupMembersQuery } from '../../features/GroupMembers/GroupMembersApi';

interface DashboardProps {
  onPageChange: (page: Page) => void;
  onShowInviteModal: () => void;
  groupId?: number;
}

// Error display component
const ErrorDisplay: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex items-center gap-2 text-red-500 p-4">
    <AlertCircle className="w-5 h-5" />
    <span className="text-sm">{message}</span>
  </div>
);

// Category icon mapping - extensible for real category data
const getCategoryIcon = (category: string) => {
  const icons: Record<string, React.ReactNode> = {
    groceries: <ShoppingCart className="w-5 h-5" />,
    utilities: <Zap className="w-5 h-5" />,
    housing: <Home className="w-5 h-5" />,
    internet: <Wifi className="w-5 h-5" />,
    food: <ShoppingCart className="w-5 h-5" />,
    entertainment: <FileText className="w-5 h-5" />,
    transport: <ArrowLeftRight className="w-5 h-5" />,
    shopping: <ShoppingCart className="w-5 h-5" />,
  };
  return icons[category?.toLowerCase()] || <ShoppingCart className="w-5 h-5" />;
};

// Protected dashboard content component
const DashboardContent: React.FC<DashboardProps> = ({ onPageChange, onShowInviteModal, groupId = 1 }) => {
  // API Queries
  const { 
    data: members = [], 
    isLoading: membersLoading, 
    error: membersError 
  } = useGetGroupMembersQuery(groupId);

  const { 
    data: expenses = [], 
    isLoading: expensesLoading, 
    error: expensesError 
  } = useGetGroupExpensesQuery({ groupId });

  const { 
    data: expenseStats, 
    isLoading: expenseStatsLoading 
  } = useGetGroupExpenseStatsQuery(groupId);

  // Transform expenses to transactions format
  const transactions = expenses.slice(0, 4).map((expense) => ({
    id: expense.id?.toString() || '',
    title: expense.name || expense.description || 'Expense',
    amount: -(expense.total_amount || expense.amount || 0),
    date: expense.createdAt || expense.date ? new Date(expense.createdAt || expense.date).toLocaleDateString() : 'Unknown',
    member: expense.paidBy?.fullName || expense.paid_by_name || 'Unknown',
    icon: getCategoryIcon(expense.category || ''),
    category: expense.category || 'other'
  }));

  // Fallback activities if no data
  const displayActivities = [
    { id: '1', description: 'No recent activity', time: 'Now', icon: <Bell className="w-4 h-4" />, color: 'bg-gray-100 text-gray-600' }
  ];

  // Mock budgets (would need BudgetsApi integration)
  const budgets: Budget[] = [
    { id: '1', name: 'Groceries', spent: 700, total: 1000, color: 'bg-indigo-500' },
    { id: '2', name: 'Utilities', spent: 225, total: 500, color: 'bg-indigo-500' },
    { id: '3', name: 'Entertainment', spent: 340, total: 400, color: 'bg-indigo-500' },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className="p-8">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">Family Budget Group</h1>
            <p className="text-gray-500">Manage your group finances and members</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onShowInviteModal}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Invite Members
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          {[
            { 
              label: 'Total Members', 
              value: membersLoading ? '...' : members.length.toString(), 
              icon: <Users className="w-5 h-5 text-blue-600" />, 
              color: 'bg-blue-50', 
              detail: `${members.filter(m => m.role === 'admin').length} admins, ${members.filter(m => m.role === 'member').length} members` 
            },
            { 
              label: 'Group Balance', 
              value: expenseStatsLoading ? '...' : `$${(expenseStats?.total_amount || 0).toLocaleString()}`, 
              icon: <span className="text-green-600 text-lg font-bold">$</span>, 
              color: 'bg-green-50', 
              detail: 'Combined funds' 
            },
            { 
              label: 'This Month', 
              value: expenseStatsLoading ? '...' : (expenseStats?.this_month_expenses || 0).toString(), 
              icon: <ArrowLeftRight className="w-5 h-5 text-purple-600" />, 
              color: 'bg-purple-50', 
              detail: 'Group transactions' 
            },
            { 
              label: 'Active Budgets', 
              value: '6', 
              icon: <Target className="w-5 h-5 text-orange-600" />, 
              color: 'bg-orange-50', 
              detail: 'Shared budgets' 
            },
          ].map((stat, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <span className="text-gray-500 text-sm">{stat.label}</span>
                <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                  {stat.icon}
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-green-600">{stat.detail}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="col-span-2 space-y-6">
            {/* Active Members */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-900">Active Members</h2>
                  <button
                    onClick={() => onPageChange('members')}
                    className="text-indigo-500 hover:text-indigo-600 text-sm font-medium"
                  >
                    Manage all
                  </button>
                </div>
              </div>
              <div className="p-6">
                {membersLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                    <span className="ml-2 text-gray-500">Loading members...</span>
                  </div>
                ) : membersError ? (
                  <ErrorDisplay message="Failed to load members" />
                ) : (
                  <div className="space-y-4">
                    {members.slice(0, 4).map((member) => (
                      <div key={member.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
                            {(member.name || `User ${member.user_id}`).split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{member.name || `User ${member.user_id}`}</div>
                            <div className="text-sm text-gray-500">{member.email || 'No email'}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            member.role === 'admin' ? 'bg-yellow-100 text-yellow-700' :
                            member.role === 'member' ? 'bg-blue-100 text-blue-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {member.role?.toUpperCase() || 'MEMBER'}
                          </span>
                          <div className={`w-2 h-2 rounded-full ${member.isActive ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                        </div>
                      </div>
                    ))}
                    {members.length === 0 && (
                      <div className="text-center py-4 text-gray-500">No members found</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-900">Recent Transactions</h2>
                  <button
                    onClick={() => onPageChange('transactions')}
                    className="text-indigo-500 hover:text-indigo-600 text-sm font-medium"
                  >
                    View all
                  </button>
                </div>
              </div>
              <div className="p-6">
                {expensesLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                    <span className="ml-2 text-gray-500">Loading transactions...</span>
                  </div>
                ) : expensesError ? (
                  <ErrorDisplay message="Failed to load transactions" />
                ) : (
                  <div className="space-y-4">
                    {transactions.map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
                            {transaction.icon}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{transaction.title}</div>
                            <div className="text-sm text-gray-500">by {transaction.member}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`font-bold ${transaction.amount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {transaction.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                          </div>
                          <div className="text-xs text-gray-400">{transaction.date}</div>
                        </div>
                      </div>
                    ))}
                    {transactions.length === 0 && (
                      <div className="text-center py-4 text-gray-500">No transactions found</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Group Budgets */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-900">Group Budgets</h2>
                  <button
                    onClick={() => onPageChange('budgets')}
                    className="text-indigo-500 hover:text-indigo-600 text-sm font-medium"
                  >
                    Manage
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-6">
                {budgets.map((budget) => (
                  <BudgetCard key={budget.id} budget={budget} />
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                </div>
                {displayActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className={`w-8 h-8 ${activity.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      {activity.icon}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.description}</p>
                      <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-indigo-50 rounded-xl p-6">
              <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => onPageChange('transactions')}
                  className="w-full flex items-center justify-between p-3 bg-white rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center text-white">
                      <Plus className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-gray-900">Add Transaction</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
                <button
                  onClick={() => onPageChange('budgets')}
                  className="w-full flex items-center justify-between p-3 bg-white rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center text-white">
                      <Target className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-gray-900">Create Budget</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
                <button
                  onClick={() => onPageChange('reports')}
                  className="w-full flex items-center justify-between p-3 bg-white rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center text-white">
                      <FileText className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-gray-900">Generate Report</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = (props) => {
  // Get current user ID (you may need to adjust this based on your auth setup)
  const currentUserId = 1;

  return (
    <AdminGuard 
      groupId={props.groupId || 1} 
      userId={currentUserId}
      showLoading={true}
    >
      <DashboardContent {...props} />
    </AdminGuard>
  );
};

export default Dashboard;
