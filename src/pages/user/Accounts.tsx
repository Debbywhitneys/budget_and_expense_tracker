import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  CreditCard, 
  DollarSign, 
  Building2, 
  RefreshCw, 
  Wallet, 
  TrendingUp,
  Loader2,
  AlertCircle,
  Archive,
  TrendingDown,
  Download,
  ChevronDown
} from 'lucide-react';
import { toast } from 'sonner';
import { useSelector } from 'react-redux';
import {
  useGetAccountsQuery,
  useCreateAccountMutation,
  useUpdateAccountMutation,
  useDeleteAccountMutation,
  useAdjustAccountBalanceMutation,
  useArchiveAccountMutation
} from '../../features/Accounts/AccountsApi';
import { useGetCategoriesQuery } from '../../features/Categories/categoriesApi';
import type { RootState } from '../../app/store';
import type { Account } from '../../types/user/types';
import AccountModal from '../../components/user/Accounts/AccountsModal';
import AccountActionsMenu from '../../components/user/Accounts/AccountsActionMenu';
import BalanceAdjustmentModal from '../../components/user/Accounts/BalanceAdjustment';
import TransferModal from '../../components/user/Accounts/TransferModal';
import ExportModal from '../../components/user/Accounts/ExportModal';
import { formatCurrency, formatDate } from '../../utils/formatters';

const Accounts: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'balance' | 'updated_at'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  
  // Modal states
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isBalanceModalOpen, setIsBalanceModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  
  // API hooks
  const {
    data: accounts = [],
    isLoading: accountsLoading,
    isError: accountsError,
    error: accountsErrorData,
    refetch: refetchAccounts
  } = useGetAccountsQuery(
    {},
    {
      retry: (failureCount, error) => {
        if (error?.status === 'network-error' && failureCount < 3) {
          return true;
        }
        return false;
      },
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    }
  );

  // const { data: totalBalanceData } = useGetTotalBalanceQuery();
  const { data: categories = [] } = useGetCategoriesQuery(
    {},
    {
      retry: (failureCount, error) => {
        if (error?.status === 'network-error' && failureCount < 3) {
          return true;
        }
        return false;
      },
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    }
  );
  
  // Account mutations
  const [createAccount, { isLoading: isCreating }] = useCreateAccountMutation();
  const [updateAccount, { isLoading: isUpdating }] = useUpdateAccountMutation();
  const [deleteAccount, { isLoading: isDeleting }] = useDeleteAccountMutation();
  const [adjustBalance, { isLoading: isAdjusting }] = useAdjustAccountBalanceMutation();
  const [archiveAccount] = useArchiveAccountMutation();
  
  // Transaction creation is not available in the current backend API
  // Transfers are not supported

  // Filter and sort accounts
  const filteredAccounts = React.useMemo(() => {
    const result = accounts.filter(account => {
      const matchesSearch = account.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          account.account_number?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedType === 'all' || account.type === selectedType;
      const matchesArchived = showArchived ? account.is_archived : !account.is_archived;
      return matchesSearch && matchesType && matchesArchived;
    });

    // Sort
    result.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'balance':
          aValue = a.balance || 0;
          bValue = b.balance || 0;
          break;
        case 'updated_at':
          aValue = new Date(a.updatedAt || a.createdAt).getTime();
          bValue = new Date(b.updatedAt || b.createdAt).getTime();
          break;
        case 'name':
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return result;
  }, [accounts, searchQuery, selectedType, showArchived, sortBy, sortOrder]);

  // Get account statistics
  const accountStats = React.useMemo(() => {
    if (!accounts.length) return null;
    
    const activeAccounts = accounts.filter(a => !a.is_archived);
    const totalBalance = activeAccounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);
    const bankAccounts = activeAccounts.filter(a => a.type === 'bank').length;
    const creditCards = activeAccounts.filter(a => a.type === 'credit_card').length;
    const cashAccounts = activeAccounts.filter(a => a.type === 'cash').length;
    const investmentAccounts = activeAccounts.filter(a => a.type === 'investment').length;
    
    // Calculate balance change (you might want to fetch this from API)
    const balanceChange = 0; // Placeholder - should come from analytics endpoint
    
    return {
      total_accounts: activeAccounts.length,
      total_balance: totalBalance,
      bank_accounts: bankAccounts,
      credit_cards: creditCards,
      cash_accounts: cashAccounts,
      investment_accounts: investmentAccounts,
      balance_change: balanceChange
    };
  }, [accounts]);

  // Account type options
  const accountTypes = [
    { value: 'all', label: 'All Types', icon: CreditCard, color: 'text-gray-600' },
    { value: 'bank', label: 'Bank', icon: Building2, color: 'text-blue-600' },
    { value: 'credit_card', label: 'Credit Card', icon: CreditCard, color: 'text-purple-600' },
    { value: 'cash', label: 'Cash', icon: Wallet, color: 'text-green-600' },
    { value: 'investment', label: 'Investment', icon: TrendingUp, color: 'text-yellow-600' }
  ];

  // Handle account creation
  const handleCreateAccount = async (accountData: any) => {
    try {
      await createAccount({
        ...accountData,
        user_id: user?.user_id || 0,
        initial_balance: parseFloat(accountData.initial_balance || '0')
      }).unwrap();
      
      setIsAccountModalOpen(false);
      refetchAccounts();
      toast.success('Account created successfully!');
    } catch (error) {
      console.error('Failed to create account:', error);
      toast.error('Failed to create account. Please try again.');
    }
  };

  // Handle account update
  const handleUpdateAccount = async (accountData: any) => {
    if (!editingAccount) return;
    
    try {
      await updateAccount({
        id: editingAccount.id,
        data: accountData
      }).unwrap();
      
      setEditingAccount(null);
      setIsAccountModalOpen(false);
      refetchAccounts();
      toast.success('Account updated successfully!');
    } catch (error) {
      console.error('Failed to update account:', error);
      toast.error('Failed to update account. Please try again.');
    }
  };

  // Handle account deletion
  const handleDeleteAccount = async (accountId: number) => {
    if (!window.confirm('Are you sure you want to delete this account? This action cannot be undone.')) {
      return;
    }
    
    try {
      await deleteAccount(accountId).unwrap();
      refetchAccounts();
      toast.success('Account deleted successfully!');
    } catch (error) {
      console.error('Failed to delete account:', error);
      toast.error('Failed to delete account. Please try again.');
    }
  };

  // Handle balance adjustment
  const handleAdjustBalance = async (data: { amount: number; note: string }) => {
    if (!selectedAccount) return;
    
    try {
      await adjustBalance({
        id: selectedAccount.id,
        amount: data.amount,
        note: data.note
      }).unwrap();
      
      setIsBalanceModalOpen(false);
      setSelectedAccount(null);
      refetchAccounts();
      toast.success('Balance adjusted successfully!');
    } catch (error) {
      console.error('Failed to adjust balance:', error);
      toast.error('Failed to adjust balance. Please try again.');
    }
  };

  // Handle archive/unarchive
  const handleArchiveAccount = async (accountId: number, archive: boolean = true) => {
    try {
      await archiveAccount({
        id: accountId,
        archive
      }).unwrap();
      
      refetchAccounts();
      toast.success(`Account ${archive ? 'archived' : 'unarchived'} successfully!`);
    } catch (error) {
      console.error('Failed to archive account:', error);
      toast.error('Failed to archive account. Please try again.');
    }
  };

  // Handle transfer - feature not available in current backend
  const handleTransfer = async (_transferData: any) => {
    // Show message that transfers are not available
    alert('Transfers are not available in the current version. This feature will be added in a future update.');
    setIsTransferModalOpen(false);
  };

  // Get account icon
  const getAccountIcon = (type: string, color: string = 'white') => {
    const iconProps = { className: `w-5 h-5 text-${color}` };
    
    switch (type) {
      case 'bank':
        return <Building2 {...iconProps} />;
      case 'credit_card':
        return <CreditCard {...iconProps} />;
      case 'cash':
        return <Wallet {...iconProps} />;
      case 'investment':
        return <TrendingUp {...iconProps} />;
      default:
        return <DollarSign {...iconProps} />;
    }
  };

  // Get account badge color
  const getAccountBadgeColor = (type: string) => {
    switch (type) {
      case 'bank':
        return 'bg-blue-100 text-blue-800';
      case 'credit_card':
        return 'bg-purple-100 text-purple-800';
      case 'cash':
        return 'bg-green-100 text-green-800';
      case 'investment':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get account type label
  const getAccountTypeLabel = (type: string) => {
    switch (type) {
      case 'bank':
        return 'Bank Account';
      case 'credit_card':
        return 'Credit Card';
      case 'cash':
        return 'Cash';
      case 'investment':
        return 'Investment';
      default:
        return 'Account';
    }
  };

  // Loading state
  if (accountsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your accounts...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (accountsError) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-800 mb-2">Failed to load accounts</h3>
            <p className="text-red-700 mb-4">
              {(accountsErrorData as any)?.data?.message || 'Please check your connection and try again.'}
            </p>
            <div className="flex gap-3 justify-center">
              <button 
                onClick={() => refetchAccounts()}
                className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
              >
                Retry
              </button>
              <button 
                onClick={() => setIsAccountModalOpen(true)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300"
              >
                Create First Account
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-6 sticky top-0 z-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Accounts</h1>
            <p className="text-gray-500 mt-1">Manage all your financial accounts and track balances</p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Export Button */}
            <button
              onClick={() => setIsExportModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            
            {/* Transfer Button */}
            <button
              onClick={() => setIsTransferModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
            >
              <RefreshCw className="w-4 h-4" />
              Transfer
            </button>
            
            {/* Add Account Button */}
            <button
              onClick={() => {
                setEditingAccount(null);
                setIsAccountModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:from-blue-700 hover:to-800"
            >
              <Plus className="w-5 h-5" />
              Add Account
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Filters and Search */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search accounts by name or number..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              
              {/* Account Type Filter */}
              <div className="flex items-center gap-2 flex-wrap">
                {accountTypes.map((type) => (
                  <button
                    key={type.value}
                    onClick={() => setSelectedType(type.value)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedType === type.value
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <type.icon className={`w-4 h-4 ${type.color}`} />
                    {type.label}
                  </button>
                ))}
              </div>
              
              {/* Sort Dropdown */}
              <div className="relative">
                <select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={(e) => {
                    const [newSortBy, newSortOrder] = e.target.value.split('-');
                    setSortBy(newSortBy as any);
                    setSortOrder(newSortOrder as any);
                  }}
                  className="appearance-none pl-4 pr-10 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                  <option value="balance-desc">Balance: High to Low</option>
                  <option value="balance-asc">Balance: Low to High</option>
                  <option value="updated_at-desc">Recently Updated</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
            
            {/* Secondary Filters */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowArchived(!showArchived)}
                  className={`flex items-center gap-2 text-sm font-medium ${
                    showArchived ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Archive className="w-4 h-4" />
                  {showArchived ? 'Hide Archived' : 'Show Archived'}
                </button>
                <span className="text-sm text-gray-500">
                  {filteredAccounts.length} accounts found
                </span>
              </div>
              
              {/* Refresh Button */}
              <button
                onClick={() => refetchAccounts()}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>

          {/* Stats Overview */}
          {accountStats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total Balance */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-sm font-medium text-gray-600">Total Balance</span>
                  <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-green-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {formatCurrency(accountStats.total_balance)}
                </div>
                <div className={`text-sm flex items-center gap-1 ${
                  accountStats.balance_change >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {accountStats.balance_change >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {accountStats.balance_change >= 0 ? '+' : ''}
                  {formatCurrency(accountStats.balance_change)} this month
                </div>
              </div>
              
              {/* Total Accounts */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-sm font-medium text-gray-600">Total Accounts</span>
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {accountStats.total_accounts}
                </div>
                <div className="text-sm text-gray-500">
                  Active accounts
                </div>
              </div>
              
              {/* Bank Accounts */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-sm font-medium text-gray-600">Bank Accounts</span>
                  <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-indigo-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {accountStats.bank_accounts}
                </div>
                <div className="text-sm text-gray-500">
                  Checking & savings
                </div>
              </div>
              
              {/* Credit Cards */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-sm font-medium text-gray-600">Credit Cards</span>
                  <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {accountStats.credit_cards}
                </div>
                <div className="text-sm text-gray-500">
                  Active cards
                </div>
              </div>
            </div>
          )}

          {/* Accounts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAccounts.length === 0 ? (
              <div className="col-span-full bg-white rounded-2xl p-12 text-center border border-gray-200">
                <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <CreditCard className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No Accounts Found</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  {searchQuery || selectedType !== 'all'
                    ? 'No accounts match your current filters. Try adjusting your search or filters.'
                    : 'Start tracking your finances by adding your first account.'
                  }
                </p>
                <button
                  onClick={() => {
                    setEditingAccount(null);
                    setIsAccountModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                >
                  <Plus className="w-5 h-5" />
                  Add Your First Account
                </button>
              </div>
            ) : (
              <>
                {filteredAccounts.map((account) => (
                  <div
                    key={account.id}
                    className={`bg-white rounded-2xl p-6 border ${
                      account.is_archived 
                        ? 'border-gray-200 opacity-75' 
                        : 'border-gray-200 hover:border-blue-300'
                    } transition-colors`}
                  >
                    {/* Account Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-1 rounded-md text-xs font-semibold ${getAccountBadgeColor(account.type)}`}>
                            {getAccountTypeLabel(account.type)}
                          </span>
                          {account.is_archived && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-xs font-semibold">
                              Archived
                            </span>
                          )}
                          {account.is_default && (
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-md text-xs font-semibold">
                              Default
                            </span>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 truncate">{account.name}</h3>
                        {account.account_number && (
                          <p className="text-sm text-gray-500 mt-1">
                            •••• {account.account_number.slice(-4)}
                          </p>
                        )}
                        {account.institution && (
                          <p className="text-sm text-gray-500">{account.institution}</p>
                        )}
                      </div>
                      
                      {/* Account Icon */}
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        account.type === 'bank' ? 'bg-blue-600' :
                        account.type === 'credit_card' ? 'bg-purple-600' :
                        account.type === 'cash' ? 'bg-green-600' :
                        account.type === 'investment' ? 'bg-yellow-600' : 'bg-gray-600'
                      }`}>
                        {getAccountIcon(account.type)}
                      </div>
                    </div>
                    
                    {/* Balance */}
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-1">Current Balance</p>
                      <p className={`text-2xl font-bold ${
                        account.type === 'credit_card' 
                          ? (account.balance || 0) < 0 ? 'text-green-600' : 'text-red-600'
                          : (account.balance || 0) >= 0 ? 'text-gray-900' : 'text-red-600'
                      }`}>
                        {formatCurrency(account.balance || 0)}
                      </p>
                      {account.credit_limit && account.type === 'credit_card' && (
                        <div className="mt-1">
                          <div className="text-xs text-gray-500">Credit Limit: {formatCurrency(account.credit_limit)}</div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                            <div 
                              className={`h-1.5 rounded-full ${
                                (Math.abs(account.balance || 0) / account.credit_limit) > 0.8 
                                  ? 'bg-red-500' 
                                  : (Math.abs(account.balance || 0) / account.credit_limit) > 0.5
                                  ? 'bg-yellow-500'
                                  : 'bg-green-500'
                              }`}
                              style={{ 
                                width: `${Math.min((Math.abs(account.balance || 0) / account.credit_limit) * 100, 100)}%` 
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Account Info */}
                    <div className="mb-6 space-y-2">
                      {account.currency && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Currency</span>
                          <span className="font-medium">{account.currency}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Last Updated</span>
                        <span className="font-medium">{formatDate(account.updated_at)}</span>
                      </div>
                      {account.notes && (
                        <div className="text-sm text-gray-500 line-clamp-2">
                          {account.notes}
                        </div>
                      )}
                    </div>
                    
                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedAccount(account);
                            setIsBalanceModalOpen(true);
                          }}
                          className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
                        >
                          Adjust Balance
                        </button>
                      </div>
                      
                      <AccountActionsMenu
                        account={account}
                        onEdit={() => {
                          setEditingAccount(account);
                          setIsAccountModalOpen(true);
                        }}
                        onArchive={() => handleArchiveAccount(account.id, !account.is_archived)}
                        onDelete={() => handleDeleteAccount(account.id)}
                        onViewDetails={() => {
                          // Navigate to account detail page
                          console.log('View details for account:', account.id);
                        }}
                      />
                    </div>
                  </div>
                ))}
                
                {/* Add New Account Card */}
                <div
                  onClick={() => {
                    setEditingAccount(null);
                    setIsAccountModalOpen(true);
                  }}
                  className="bg-white rounded-2xl p-6 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center min-h-[280px] hover:border-blue-400 hover:bg-blue-50/50 transition-colors cursor-pointer group"
                >
                  <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                    <Plus className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Add New Account</h3>
                  <p className="text-sm text-gray-500 text-center max-w-xs">
                    Connect a bank account or create a manual account to track
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <AccountModal
        isOpen={isAccountModalOpen}
        onClose={() => {
          setIsAccountModalOpen(false);
          setEditingAccount(null);
        }}
        onSubmit={editingAccount ? handleUpdateAccount : handleCreateAccount}
        account={editingAccount}
        user={user}
        isLoading={isCreating || isUpdating}
        categories={categories}
      />

      <BalanceAdjustmentModal
        isOpen={isBalanceModalOpen}
        onClose={() => {
          setIsBalanceModalOpen(false);
          setSelectedAccount(null);
        }}
        onSubmit={handleAdjustBalance}
        account={selectedAccount}
        isLoading={isAdjusting}
      />

      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        onSubmit={handleTransfer}
        accounts={accounts.filter(a => !a.is_archived)}
        isLoading={isDeleting}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        accounts={accounts}
      />
    </div>
  );
};

export default Accounts;