import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  ShoppingCart,
  DollarSign,
  Coffee,
  Building2,
  Fuel,
  Film,
  Heart,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Filter,
  Download,
  TrendingUp,
  TrendingDown,
  BarChart3,
  RefreshCw,
  ChevronDown,
  ArrowUpDown,
  FileText
} from 'lucide-react';
import { useSelector } from 'react-redux';
import {
  useGetTransactionsQuery,
  useCreateTransactionMutation,
  useUpdateTransactionMutation,
  useDeleteTransactionMutation
} from '../../features/Transactions/TransactionsApi';
import { useGetAccountsQuery } from '../../features/Accounts/AccountsApi';
import { useGetCategoriesQuery } from '../../features/Categories/categoriesApi';
import {
  useGetCashFlowAnalysisQuery,
  useGetSpendingByCategoryQuery
} from '../../features/Analytics/AnalyticsApi';
import type { RootState } from '../../app/store';
import TransactionModal from '../../components/user/transactions/TransactionModal';
import TransactionActionsMenu from '../../components/user/transactions/TransactionsActionsMenu';
import BulkActionsMenu from '../../components/user/transactions/BulkActionsMenu';
import DateRangePicker from '../../components/user/transactions/DateRangePicker';
import { formatCurrency, formatDate } from '../../utils/formatters';

const TransactionsPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [dateRange, setDateRange] = useState<{ start: Date | null; end: Date | null }>({
    start: new Date(new Date().setDate(new Date().getDate() - 30)), // Last 30 days
    end: new Date()
  });
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'description'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [selectedTransactions, setSelectedTransactions] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  
  // Modal states
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  
  // Fetch data - get transactions from analytics list endpoint
  // Note: We get transactions from the analytics list endpoint
  // because CRUD endpoints don't exist in backend - read-only mode
  const {
    data: transactions = [],
    isLoading: transactionsLoading,
    isError: transactionsIsError,
    error: transactionsError,
    refetch: refetchTransactions
  } = useGetTransactionsQuery(
    { userId: user?.user_id || 0, limit: 100, sort: 'desc' },
    {
      retry: 3,
    }
  );

  const { data: accounts = [] } = useGetAccountsQuery();
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: cashFlowData } = useGetCashFlowAnalysisQuery({
    userId: user?.user_id || 0,
    startDate: dateRange.start?.toISOString().split('T')[0] || '',
    endDate: dateRange.end?.toISOString().split('T')[0] || ''
  });
  const { data: spendingByCategory = [] } = useGetSpendingByCategoryQuery({
    userId: user?.user_id || 0,
    startDate: dateRange.start?.toISOString().split('T')[0] || '',
    endDate: dateRange.end?.toISOString().split('T')[0] || ''
  });

  // Transaction mutations
  const [createTransaction, { isLoading: isCreating }] = useCreateTransactionMutation();
  const [updateTransaction, { isLoading: isUpdating }] = useUpdateTransactionMutation();
  const [deleteTransaction, { isLoading: isDeleting }] = useDeleteTransactionMutation();

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'amount':
          aValue = a.amount;
          bValue = b.amount;
          break;
        case 'description':
          aValue = (a.description || '').toLowerCase();
          bValue = (b.description || '').toLowerCase();
          break;
        case 'date':
        default:
          aValue = a.transaction_date && !isNaN(new Date(a.transaction_date).getTime())
            ? new Date(a.transaction_date).getTime()
            : 0;
          bValue = b.transaction_date && !isNaN(new Date(b.transaction_date).getTime())
            ? new Date(b.transaction_date).getTime()
            : 0;
      }
      
      return sortOrder === 'asc' 
        ? aValue > bValue ? 1 : -1
        : aValue < bValue ? 1 : -1;
    });
  }, [transactions, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTransactions.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTransactions, currentPage, itemsPerPage]);

  // Calculate totals
  const totals = useMemo(() => {
    const incomeTotal = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenseTotal = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      income: incomeTotal,
      expense: expenseTotal,
      net: incomeTotal - expenseTotal
    };
  }, [filteredTransactions]);

  // Get category icon from real API data or fallback
  const getCategoryIcon = (categoryNameOrObject: any) => {
    if (!categoryNameOrObject) return <DollarSign className="w-4 h-4" />;
    
    // If it's a category object from API, use its icon directly
    if (typeof categoryNameOrObject === 'object' && categoryNameOrObject.icon) {
      const iconMap: Record<string, React.ReactNode> = {
        'shopping': <ShoppingCart className="w-4 h-4" />,
        'food': <Coffee className="w-4 h-4" />,
        'housing': <Building2 className="w-4 h-4" />,
        'transportation': <Fuel className="w-4 h-4" />,
        'entertainment': <Film className="w-4 h-4" />,
        'health': <Heart className="w-4 h-4" />,
        'income': <TrendingUp className="w-4 h-4" />,
        'utilities': <Building2 className="w-4 h-4" />
      };
      return iconMap[categoryNameOrObject.icon] || <DollarSign className="w-4 h-4" />;
    }
    
    // If it's a category name, find the actual category in API data
    const categoryName = typeof categoryNameOrObject === 'string' ? categoryNameOrObject : categoryNameOrObject.name;
    const actualCategory = categories.find(cat =>
      cat.name.toLowerCase() === categoryName?.toLowerCase() ||
      cat.id === (categoryNameOrObject.id || categoryNameOrObject.category_id)
    );
    
    if (actualCategory?.icon) {
      const iconMap: Record<string, React.ReactNode> = {
        'shopping': <ShoppingCart className="w-4 h-4" />,
        'food': <Coffee className="w-4 h-4" />,
        'housing': <Building2 className="w-4 h-4" />,
        'transportation': <Fuel className="w-4 h-4" />,
        'entertainment': <Film className="w-4 h-4" />,
        'health': <Heart className="w-4 h-4" />,
        'income': <TrendingUp className="w-4 h-4" />,
        'utilities': <Building2 className="w-4 h-4" />
      };
      return iconMap[actualCategory.icon] || <DollarSign className="w-4 h-4" />;
    }
    
    // Fallback mapping by name
    const iconMap: Record<string, React.ReactNode> = {
      'shopping': <ShoppingCart className="w-4 h-4" />,
      'food': <Coffee className="w-4 h-4" />,
      'housing': <Building2 className="w-4 h-4" />,
      'transportation': <Fuel className="w-4 h-4" />,
      'entertainment': <Film className="w-4 h-4" />,
      'health': <Heart className="w-4 h-4" />,
      'income': <TrendingUp className="w-4 h-4" />,
      'utilities': <Building2 className="w-4 h-4" />
    };
    
    return iconMap[categoryName?.toLowerCase()] || <DollarSign className="w-4 h-4" />;
  };

  const getCategoryColor = (categoryNameOrObject: any) => {
    if (!categoryNameOrObject) return 'bg-gray-100 text-gray-600';
    
    // If it's a category object from API, use its color directly
    if (typeof categoryNameOrObject === 'object' && categoryNameOrObject.color) {
      return categoryNameOrObject.color;
    }
    
    // If it's a category name, find the actual category in API data
    const categoryName = typeof categoryNameOrObject === 'string' ? categoryNameOrObject : categoryNameOrObject.name;
    const actualCategory = categories.find(cat =>
      cat.name.toLowerCase() === categoryName?.toLowerCase() ||
      cat.id === (categoryNameOrObject.id || categoryNameOrObject.category_id)
    );
    
    if (actualCategory?.color) {
      return actualCategory.color;
    }
    
    // Fallback mapping by name
    const colorMap: Record<string, string> = {
      'shopping': 'bg-purple-100 text-purple-700',
      'food': 'bg-amber-100 text-amber-700',
      'housing': 'bg-blue-100 text-blue-700',
      'transportation': 'bg-indigo-100 text-indigo-700',
      'entertainment': 'bg-pink-100 text-pink-700',
      'health': 'bg-cyan-100 text-cyan-700',
      'income': 'bg-green-100 text-green-700',
      'utilities': 'bg-teal-100 text-teal-700'
    };
    
    return colorMap[categoryName?.toLowerCase()] || 'bg-gray-100 text-gray-600';
  };

  // Handle transaction creation using POST /analytics endpoint
  const handleCreateTransaction = async (transactionData: CreateTransaction) => {
    try {
      await createTransaction(transactionData).unwrap();
      
      setIsTransactionModalOpen(false);
      refetchTransactions(); // Refresh the transactions list
    } catch (error: any) {
      console.error('Failed to create transaction:', error);
      const errorMessage = error?.data?.message || error?.error || error?.message || 'Failed to create transaction';
      alert(`Failed to create transaction: ${errorMessage}`);
    }
  };

  // Handle transaction update using PUT /analytics/:id endpoint
  const handleUpdateTransaction = async (transactionData: CreateTransaction) => {
    if (!editingTransaction) return;
    
    try {
      await updateTransaction({
        id: editingTransaction.id,
        data: transactionData
      }).unwrap();
      
      setEditingTransaction(null);
      setIsTransactionModalOpen(false);
      refetchTransactions(); // Refresh the transactions list
    } catch (error: any) {
      console.error('Failed to update transaction:', error);
      const errorMessage = error?.data?.message || error?.error || error?.message || 'Failed to update transaction';
      alert(`Failed to update transaction: ${errorMessage}`);
    }
  };

  // Handle transaction deletion using DELETE /analytics/:id endpoint
  const handleDeleteTransaction = async (transactionId: number) => {
    if (!window.confirm('Are you sure you want to delete this transaction? This action cannot be undone.')) {
      return;
    }
    
    try {
      await deleteTransaction(transactionId).unwrap();
      refetchTransactions(); // Refresh the transactions list
    } catch (error: any) {
      console.error('Failed to delete transaction:', error);
      const errorMessage = error?.data?.message || error?.error || error?.message || 'Failed to delete transaction';
      alert(`Failed to delete transaction: ${errorMessage}`);
    }
  };

  // Handle bulk deletion
  const handleBulkDelete = async () => {
    if (selectedTransactions.length === 0) return;
    
    if (!window.confirm(`Are you sure you want to delete ${selectedTransactions.length} transactions? This action cannot be undone.`)) {
      return;
    }
    
    try {
      await Promise.all(
        selectedTransactions.map(id => deleteTransaction(id).unwrap())
      );
      setSelectedTransactions([]);
      refetchTransactions(); // Refresh the transactions list
    } catch (error: any) {
      console.error('Failed to delete transactions:', error);
      const errorMessage = error?.data?.message || error?.error || error?.message || 'Failed to delete transactions';
      alert(`Failed to delete transactions: ${errorMessage}`);
    }
  };

  // Handle export (read-only mode - not available)
  const handleExport = async () => {
    // Show message that export is not available
    alert('Transaction export is not available in the current version. Please contact your administrator to enable this feature.');
  };

  // Handle transaction selection
  const handleSelectTransaction = (transactionId: number) => {
    setSelectedTransactions(prev =>
      prev.includes(transactionId)
        ? prev.filter(id => id !== transactionId)
        : [...prev, transactionId]
    );
  };

  const handleSelectAll = () => {
    if (selectedTransactions.length === paginatedTransactions.length) {
      setSelectedTransactions([]);
    } else {
      setSelectedTransactions(paginatedTransactions.map(t => t.id));
    }
  };

  // Reset filters
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setSelectedCategory('all');
    setSelectedAccount('all');
    setDateRange({
      start: new Date(new Date().setDate(new Date().getDate() - 30)),
      end: new Date()
    });
    setSortBy('date');
    setSortOrder('desc');
    setCurrentPage(1);
    setSelectedTransactions([]);
  };

  // Loading state
  if (transactionsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your transactions...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (transactionsError) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-800 mb-2">Failed to load transactions</h3>
            <p className="text-red-700 mb-4">
              {transactionsError && typeof transactionsError === 'object' && 'data' in transactionsError && (transactionsError as any).data?.message
                ? (transactionsError as any).data.message
                : 'Please check your connection and try again.'}
            </p>
            <button 
              onClick={() => refetchTransactions()}
              className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
            >
              Retry
            </button>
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
            <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
            <p className="text-gray-500 mt-1">Track and manage all your financial activities</p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Export Button */}
            <button
              onClick={handleExport}
              disabled={filteredTransactions.length === 0}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            
            {/* Add Transaction Button */}
            <button
              onClick={() => {
                setEditingTransaction(null);
                setIsTransactionModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:from-blue-700 hover:to-blue-800"
            >
              <Plus className="w-5 h-5" />
              Add Transaction
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Total Transactions</span>
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">{filteredTransactions.length}</div>
              <div className="text-sm text-gray-500">In selected period</div>
            </div>
            
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Total Income</span>
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">{formatCurrency(totals.income)}</div>
              <div className="text-sm text-gray-500">
                {cashFlowData && cashFlowData.length > 0 ? `Cash Flow: ${formatCurrency(cashFlowData[0].net_flow)}` : 'No cash flow data'}
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Total Expenses</span>
                <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-red-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">{formatCurrency(totals.expense)}</div>
              <div className="text-sm text-gray-500">In selected period</div>
            </div>
            
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Net Flow</span>
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <div className={`text-3xl font-bold mb-2 ${
                totals.net >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {totals.net >= 0 ? '+' : ''}{formatCurrency(totals.net)}
              </div>
              <div className={`text-sm flex items-center gap-1 ${
                totals.net >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {totals.net >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {totals.net >= 0 ? 'Positive' : 'Negative'} cash flow
              </div>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by description, category, or amount..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              
              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
              >
                <Filter className="w-4 h-4" />
                Filters
                {showFilters ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4 transform rotate-180" />
                )}
              </button>
              
              {/* Reset Filters */}
              <button
                onClick={resetFilters}
                className="flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
              >
                <RefreshCw className="w-4 h-4" />
                Reset
              </button>
            </div>
            
            {/* Expanded Filters */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t border-gray-100 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Transaction Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(['all', 'income', 'expense'] as const).map((type) => (
                        <button
                          key={type}
                          onClick={() => setSelectedType(type)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            selectedType === type
                              ? type === 'income' ? 'bg-green-100 text-green-700' :
                                type === 'expense' ? 'bg-red-100 text-red-700' :
                                'bg-gray-100 text-gray-700'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Category Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="all">All Categories</option>
                      {categories.map(category => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {/* Account Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account
                    </label>
                    <select
                      value={selectedAccount}
                      onChange={(e) => setSelectedAccount(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="all">All Accounts</option>
                      {accounts.map(account => (
                        <option key={account.id} value={account.id}>
                          {account.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {/* Date Range */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date Range
                    </label>
                    <DateRangePicker
                      startDate={dateRange.start}
                      endDate={dateRange.end}
                      onChange={setDateRange}
                      className="w-full"
                    />
                  </div>
                </div>
                
                {/* Sort Options */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Sort By
                      </label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'date' | 'amount' | 'description')}
                        className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="date">Date</option>
                        <option value="amount">Amount</option>
                        <option value="description">Description</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Order
                      </label>
                      <button
                        onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                        className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
                      >
                        <ArrowUpDown className="w-4 h-4" />
                        {sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                      </button>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Items per page
                    </label>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(parseInt(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="10">10</option>
                      <option value="20">20</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bulk Actions */}
          {selectedTransactions.length > 0 && (
            <div className="mb-4">
              <BulkActionsMenu
                selectedCount={selectedTransactions.length}
                onDelete={handleBulkDelete}
                onExport={() => console.log('Export selected')}
                onClear={() => setSelectedTransactions([])}
              />
            </div>
          )}

          {/* Transactions Table */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            {filteredTransactions.length === 0 ? (
              <div className="p-12 text-center">
                <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">No Transactions Found</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  {searchQuery || selectedType !== 'all' || selectedCategory !== 'all' || selectedAccount !== 'all'
                    ? 'No transactions match your current filters. Try adjusting your search criteria.'
                    : 'Start tracking your finances by adding your first transaction.'}
                </p>
                <button
                  onClick={() => {
                    setEditingTransaction(null);
                    setIsTransactionModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                >
                  <Plus className="w-5 h-5" />
                  Add Your First Transaction
                </button>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="w-12 p-4">
                          <input
                            type="checkbox"
                            checked={selectedTransactions.length === paginatedTransactions.length && paginatedTransactions.length > 0}
                            onChange={handleSelectAll}
                            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                        </th>
                        <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Description
                        </th>
                        <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Category
                        </th>
                        <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Account
                        </th>
                        <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {paginatedTransactions.map((transaction) => (
                        <tr 
                          key={transaction.id} 
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="p-4">
                            <input
                              type="checkbox"
                              checked={selectedTransactions.includes(transaction.id)}
                              onChange={() => handleSelectTransaction(transaction.id)}
                              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                          </td>
                          <td className="p-4">
                            <div className="flex flex-col">
                              <div className="text-sm font-medium text-gray-900">
                                {formatDate(transaction.transaction_date)}
                              </div>
                              <div className="text-xs text-gray-500">
                                {new Date(transaction.transaction_date).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                getCategoryColor({ name: typeof transaction.category === 'string' ? transaction.category : transaction.category?.name })
                              }`}>
                                {getCategoryIcon({ name: typeof transaction.category === 'string' ? transaction.category : transaction.category?.name })}
                              </div>
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {transaction.description}
                                </div>
                                <div className="text-xs text-gray-500 capitalize">
                                  {typeof transaction.type === 'string' ? transaction.type : 'transaction'}
                                  {transaction.is_recurring && (
                                    <span className="ml-2 text-blue-600">• Recurring</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            {transaction.category ? (
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
                                getCategoryColor({ name: typeof transaction.category === 'string' ? transaction.category : transaction.category?.name })
                              }`}>
                                {getCategoryIcon({ name: typeof transaction.category === 'string' ? transaction.category : transaction.category?.name })}
                                {typeof transaction.category === 'string' ? transaction.category : transaction.category?.name}
                              </span>
                            ) : (
                              <span className="text-sm text-gray-500">Uncategorized</span>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="text-sm text-gray-900">
                              {typeof transaction.account === 'string' ? transaction.account : transaction.account?.name || 'Unknown Account'}
                            </div>
                            <div className="text-xs text-gray-500">
                              {typeof transaction.account === 'object' ? transaction.account?.type || '' : ''}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className={`text-sm font-bold ${
                              transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                            </div>
                            {typeof transaction.category === 'object' && transaction.category?.type === 'expense' && spendingByCategory.find(c => c.category === (typeof transaction.category === 'object' ? transaction.category.name : '')) && (
                              <div className="text-xs text-gray-500 mt-1">
                                {Math.round((transaction.amount / totals.expense) * 100)}% of expenses
                              </div>
                            )}
                          </td>
                          <td className="p-4">
                            <TransactionActionsMenu
                              transaction={transaction}
                              onEdit={() => {
                                setEditingTransaction(transaction);
                                setIsTransactionModalOpen(true);
                              }}
                              onDelete={() => handleDeleteTransaction(transaction.id)}
                              onDuplicate={() => {
                                // Handle duplicate logic
                                console.log('Duplicate transaction:', transaction.id);
                              }}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                    <div className="text-sm text-gray-500">
                      Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredTransactions.length)} of {filteredTransactions.length} transactions
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="w-5 h-5 text-gray-600" />
                      </button>
                      
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                              currentPage === pageNum
                                ? 'bg-blue-600 text-white'
                                : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Next page"
                      >
                        <ChevronRight className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => {
          setIsTransactionModalOpen(false);
          setEditingTransaction(null);
        }}
        onSubmit={editingTransaction ? handleUpdateTransaction : handleCreateTransaction}
        isLoading={isCreating || isUpdating}
        accounts={accounts}
        categories={categories}
        user={user}
      />
    </div>
  );
};

export default TransactionsPage;