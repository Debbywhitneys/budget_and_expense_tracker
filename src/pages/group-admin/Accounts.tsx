import React, { useState } from 'react';
import {
  Search,
  Plus,
  CreditCard,
  DollarSign,
  Building2,
  Eye,
  Edit2,
  MoreVertical,
  Wallet,
  Loader2,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import AdminGuard from '../../components/group-admin/AdminGuard';
import { useGetAccountsQuery } from '../../features/Accounts/AccountsApi';
import { formatCurrency } from '../../utils/formatters';

interface GroupAdminAccountsProps {
  groupId?: number;
}

const AccountsContent: React.FC<GroupAdminAccountsProps> = () => {
  const [searchQuery, setSearchQuery] = useState('');

  // API Query - Note: This uses the general accounts API
  // In a full implementation, you'd have a group-specific accounts API
  const {
    data: accounts = [],
    isLoading,
    error,
    refetch
  } = useGetAccountsQuery();

  // Filter accounts based on search
  const filteredAccounts = accounts.filter(account =>
    account.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    account.type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate totals
  const totalBalance = filteredAccounts.reduce((sum, acc) => sum + (acc.current_balance || 0), 0);
  const bankTotal = filteredAccounts
    .filter(acc => acc.type === 'bank')
    .reduce((sum, acc) => sum + (acc.current_balance || 0), 0);
  // Note: 'investment' is not a valid Account type in the backend
  // This would need to be handled separately or removed

  // Get account icon based on type
  const getAccountIcon = (type?: string) => {
    const icons: Record<string, React.ReactNode> = {
      bank: <Building2 className="w-6 h-6 text-white" />,
      credit_card: <Wallet className="w-6 h-6 text-white" />,
      cash: <DollarSign className="w-6 h-6 text-white" />,
    };
    return icons[type?.toLowerCase() || ''] || <DollarSign className="w-6 h-6 text-white" />;
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <span className="ml-3 text-gray-600">Loading accounts...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-800 mb-2">Failed to load accounts</h3>
          <p className="text-red-700 mb-4">Please check your connection and try again.</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
          >
            <RefreshCw className="w-4 h-4 inline mr-2" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className="p-8">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Group Accounts</h1>
            <p className="text-gray-500 mt-1">Manage group financial accounts</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search accounts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">
              <Plus className="w-5 h-5" />
              Add Account
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">Total Accounts</span>
              <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-purple-600" />
              </div>
            </div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{filteredAccounts.length}</div>
            <p className="text-sm text-gray-500">Active accounts</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">Total Balance</span>
              <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-teal-600" />
              </div>
            </div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{formatCurrency(totalBalance)}</div>
            <p className="text-sm text-gray-500">Across all accounts</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">Bank Accounts</span>
              <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-indigo-600" />
              </div>
            </div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{formatCurrency(bankTotal)}</div>
            <p className="text-sm text-gray-500">{filteredAccounts.filter(a => a.type === 'bank').length} accounts</p>
          </div>

          {/* Investment accounts card removed - 'investment' is not a valid Account type */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">Credit Cards</span>
              <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-green-600" />
              </div>
            </div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{formatCurrency(filteredAccounts.filter(a => a.type === 'credit_card').reduce((sum, acc) => sum + (acc.current_balance || 0), 0))}</div>
            <p className="text-sm text-gray-500">{filteredAccounts.filter(a => a.type === 'credit_card').length} cards</p>
          </div>
        </div>

        {/* All Accounts Section */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">All Accounts</h2>
          <span className="text-sm text-gray-500">{filteredAccounts.length} accounts</span>
        </div>

        {/* Accounts Grid */}
        {filteredAccounts.length === 0 ? (
          <div className="bg-white rounded-xl p-12 border border-gray-200 text-center">
            <Wallet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Accounts Found</h3>
            <p className="text-gray-600 mb-6">
              {searchQuery ? 'No accounts match your search.' : 'Add your first account to get started.'}
            </p>
            <button className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700">
              <Plus className="w-5 h-5" />
              Add Account
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6">
            {filteredAccounts.map((account) => (
              <div key={account.id} className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full mb-2 uppercase">
                      {account.type || 'Account'}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{account.name}</h3>
                    <p className="text-sm text-gray-500">•••• {account.account_number?.slice(-4) || '****'}</p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center">
                    {getAccountIcon(account.type)}
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-1">Current Balance</p>
                  <p className={`text-3xl font-bold ${(account.current_balance || 0) >= 0 ? 'text-gray-900' : 'text-red-600'}`}>
                    {formatCurrency(account.current_balance || 0)}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <span className="text-sm text-gray-500">
                    Updated {account.updatedAt ? new Date(account.updatedAt).toLocaleDateString() : 'recently'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-gray-100 rounded-lg" title="View">
                      <Eye className="w-4 h-4 text-gray-500" />
                    </button>
                    <button className="p-2 hover:bg-gray-100 rounded-lg" title="Edit">
                      <Edit2 className="w-4 h-4 text-gray-500" />
                    </button>
                    <button className="p-2 hover:bg-gray-100 rounded-lg" title="More">
                      <MoreVertical className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Add New Account Card */}
            <div className="bg-white rounded-xl p-6 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center min-h-[280px] hover:border-indigo-400 hover:bg-indigo-50/50 transition-colors cursor-pointer">
              <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mb-4">
                <Plus className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Add New Account</h3>
              <p className="text-sm text-gray-500 text-center max-w-xs">
                Connect a bank account or create a manual account to track
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const GroupAdminAccounts: React.FC<GroupAdminAccountsProps> = (props) => {
  // Get current user ID (you may need to adjust this based on your auth setup)
  const currentUserId = 1;

  return (
    <AdminGuard 
      groupId={props.groupId || 1} 
      userId={currentUserId}
      showLoading={true}
    >
      <AccountsContent {...props} />
    </AdminGuard>
  );
};

export default GroupAdminAccounts;
