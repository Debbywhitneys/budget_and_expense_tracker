import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  ShoppingCart,
  DollarSign,
  Zap,
  Home,
  Wifi,
  Download,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  FileText,
  Edit2,
  Trash2,
  Eye,
  ArrowUpDown
} from 'lucide-react';
import AdminGuard from '../../components/group-admin/AdminGuard';
import { useGetGroupExpensesQuery, useDeleteGroupExpenseMutation } from '../../features/GroupExpenses/GroupExpensesApi';
import { formatCurrency, formatDate } from '../../utils/formatters';

// Types for flexible configuration
export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface ColumnConfig {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface ActionConfig {
  key: string;
  label: string;
  icon: React.ReactNode;
  variant?: 'default' | 'danger' | 'warning';
  onClick: (item: any) => void | Promise<void>;
  disabled?: (item: any) => boolean;
  show?: (item: any) => boolean;
}

export interface TransactionStatsConfig {
  title: string;
  key: string;
  icon: React.ReactNode;
  format?: (value: number) => string;
  color?: string;
  bgColor?: string;
}

interface GroupAdminTransactionsProps {
  groupId?: number;
  // Flexible filter configuration
  filters?: FilterOption[];
  defaultFilter?: string;
  onFilterChange?: (filter: string) => void;
  
  // Flexible table columns
  columns?: ColumnConfig[];
  
  // Flexible actions
  actions?: ActionConfig[];
  
  // Stats configuration
  stats?: TransactionStatsConfig[];
  
  // Custom styling
  className?: string;
  
  // Callbacks
  onAddExpense?: () => void;
  onExport?: () => void;
  onSearch?: (query: string) => void;
  
  // Custom renderers
  customStatusRenderer?: (status: string, item: any) => React.ReactNode;
  customAmountRenderer?: (amount: number, item: any) => React.ReactNode;
  customCategoryRenderer?: (category: string, item: any) => React.ReactNode;
  customDateRenderer?: (date: string, item: any) => React.ReactNode;
  
  // Configuration options
  enableSorting?: boolean;
  enableFiltering?: boolean;
  enableSearch?: boolean;
  enableExport?: boolean;
  enableAddExpense?: boolean;
  enablePagination?: boolean;
  itemsPerPage?: number;
}

const DEFAULT_FILTERS: FilterOption[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'settled', label: 'Settled' }
];

const DEFAULT_COLUMNS: ColumnConfig[] = [
  { key: 'date', label: 'Date', sortable: true, width: 'w-32', align: 'left' },
  { key: 'description', label: 'Description', sortable: true, align: 'left' },
  { key: 'category', label: 'Category', sortable: true, width: 'w-32', align: 'left' },
  { key: 'amount', label: 'Amount', sortable: true, width: 'w-32', align: 'right' },
  { key: 'status', label: 'Status', sortable: true, width: 'w-24', align: 'center' },
  { key: 'actions', label: 'Actions', width: 'w-32', align: 'center' }
];

const DEFAULT_STATS: TransactionStatsConfig[] = [
  {
    title: 'Total Expenses',
    key: 'count',
    icon: <FileText className="w-5 h-5 text-blue-600" />,
    bgColor: 'bg-blue-50',
    format: (value) => value.toString()
  },
  {
    title: 'Total Amount',
    key: 'total',
    icon: <TrendingUp className="w-5 h-5 text-green-600" />,
    bgColor: 'bg-green-50',
    format: formatCurrency
  },
  {
    title: 'Pending',
    key: 'pending',
    icon: <TrendingDown className="w-5 h-5 text-amber-600" />,
    bgColor: 'bg-amber-50',
    format: (value) => value.toString()
  },
  {
    title: 'Settled',
    key: 'settled',
    icon: <BarChart3 className="w-5 h-5 text-purple-600" />,
    bgColor: 'bg-purple-50',
    format: (value) => value.toString()
  }
];

const DEFAULT_ACTIONS: ActionConfig[] = [
  {
    key: 'view',
    label: 'View',
    icon: <Eye className="w-4 h-4" />,
    onClick: (item) => console.log('View:', item.id)
  },
  {
    key: 'edit',
    label: 'Edit',
    icon: <Edit2 className="w-4 h-4" />,
    onClick: (item) => console.log('Edit:', item.id)
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 className="w-4 h-4" />,
    variant: 'danger',
    onClick: (item) => console.log('Delete:', item.id)
  }
];

const TransactionsContent: React.FC<GroupAdminTransactionsProps> = ({ 
  groupId = 1,
  filters = DEFAULT_FILTERS,
  defaultFilter = 'all',
  onFilterChange,
  columns = DEFAULT_COLUMNS,
  actions = DEFAULT_ACTIONS,
  stats = DEFAULT_STATS,
  className = '',
  onAddExpense,
  onExport,
  onSearch,
  customStatusRenderer,
  customAmountRenderer,
  customCategoryRenderer,
  customDateRenderer,
  enableSorting = true,
  enableFiltering = true,
  enableSearch = true,
  enableExport = true,
  enableAddExpense = true,
  enablePagination = true,
  itemsPerPage: customItemsPerPage
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState(defaultFilter);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(customItemsPerPage || 10);
  const [sortColumn, setSortColumn] = useState<string>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // API Queries
  const {
    data: expenses = [],
    isLoading,
    error,
    refetch
  } = useGetGroupExpensesQuery({
    groupId,
    filters: {
      is_settled: selectedFilter === 'all' ? undefined : selectedFilter === 'settled' ? '1' : '0',
      search: searchQuery || undefined
    }
  });

  const [deleteExpense] = useDeleteGroupExpenseMutation();

  // Handle filter changes
  const handleFilterChange = (filter: string) => {
    setSelectedFilter(filter);
    setCurrentPage(1); // Reset to first page
    onFilterChange?.(filter);
  };

  // Handle search changes
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page
    onSearch?.(query);
  };

  // Enhanced sorting
  const handleSort = (columnKey: string) => {
    if (!enableSorting) return;
    
    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  // Filter, sort and paginate
  const filteredAndSortedExpenses = useMemo(() => {
    let filtered = expenses.filter(expense => {
      const matchesSearch = !searchQuery || 
        expense.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        expense.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });

    // Apply sorting
    if (enableSorting && sortColumn) {
      filtered.sort((a, b) => {
        let aValue = a[sortColumn as keyof typeof a];
        let bValue = b[sortColumn as keyof typeof b];

        // Handle date sorting
        if (sortColumn === 'created_at' || sortColumn === 'date') {
          aValue = aValue && !isNaN(new Date(aValue as string).getTime())
            ? new Date(aValue as string).getTime()
            : 0;
          bValue = bValue && !isNaN(new Date(bValue as string).getTime())
            ? new Date(bValue as string).getTime()
            : 0;
        }

        // Handle numeric sorting
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
        }

        // Handle string sorting
        const aStr = String(aValue).toLowerCase();
        const bStr = String(bValue).toLowerCase();
        if (sortDirection === 'asc') {
          return aStr.localeCompare(bStr);
        } else {
          return bStr.localeCompare(aStr);
        }
      });
    }

    return filtered;
  }, [expenses, searchQuery, sortColumn, sortDirection, enableSorting]);

  const totalPages = Math.ceil(filteredAndSortedExpenses.length / itemsPerPage);
  const paginatedExpenses = useMemo(() => {
    if (!enablePagination) return filteredAndSortedExpenses;
    
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedExpenses.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedExpenses, currentPage, itemsPerPage, enablePagination]);

  // Enhanced category icon mapping - extensible for real category data
  const getCategoryIcon = (category?: string) => {
    const icons: Record<string, React.ReactNode> = {
      groceries: <ShoppingCart className="w-4 h-4" />,
      utilities: <Zap className="w-4 h-4" />,
      housing: <Home className="w-4 h-4" />,
      internet: <Wifi className="w-4 h-4" />,
      food: <ShoppingCart className="w-4 h-4" />,
      entertainment: <FileText className="w-4 h-4" />,
      transport: <TrendingUp className="w-4 h-4" />,
      shopping: <ShoppingCart className="w-4 h-4" />,
      default: <DollarSign className="w-4 h-4" />
    };
    return icons[category?.toLowerCase() || 'default'] || icons.default;
  };

  // Enhanced status rendering
  const renderStatus = (isSettled: boolean, item: any) => {
    if (customStatusRenderer) {
      return customStatusRenderer(isSettled ? 'settled' : 'pending', item);
    }

    const statusConfig = {
      settled: { bg: 'bg-green-100', text: 'text-green-800', label: 'Settled' },
      pending: { bg: 'bg-amber-100', text: 'text-amber-800', label: 'Pending' }
    };

    const config = isSettled ? statusConfig.settled : statusConfig.pending;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  // Enhanced amount rendering
  const renderAmount = (amount: number, item: any) => {
    if (customAmountRenderer) {
      return customAmountRenderer(amount, item);
    }

    return (
      <div className="text-sm font-bold text-red-600">
        -{formatCurrency(amount)}
      </div>
    );
  };

  // Enhanced category rendering
  const renderCategory = (category: string, item: any) => {
    if (customCategoryRenderer) {
      return customCategoryRenderer(category, item);
    }

    return (
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
          {getCategoryIcon(category)}
        </div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          {category || 'Uncategorized'}
        </span>
      </div>
    );
  };

  // Enhanced date rendering
  const renderDate = (date: string, item: any) => {
    if (customDateRenderer) {
      return customDateRenderer(date, item);
    }

    return (
      <div className="text-sm font-medium text-gray-900">
        {formatDate(date)}
      </div>
    );
  };

  // Enhanced actions rendering
  const renderActions = (item: any) => {
    const visibleActions = actions.filter(action => {
      return !action.show || action.show(item);
    });

    if (visibleActions.length === 0) return null;

    return (
      <div className="flex items-center gap-1">
        {visibleActions.map((action) => {
          const isDisabled = action.disabled?.(item);
          const buttonClass = action.variant === 'danger' 
            ? 'p-1.5 hover:bg-red-100 rounded-lg' 
            : 'p-1.5 hover:bg-gray-100 rounded-lg';

          return (
            <button
              key={action.key}
              onClick={() => action.onClick(item)}
              disabled={isDisabled}
              className={`${buttonClass} ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              title={action.label}
            >
              {action.icon}
            </button>
          );
        })}
      </div>
    );
  };

  // Calculate totals with dynamic stats
  const totals = useMemo(() => {
    const calculated: Record<string, number> = {};
    
    stats.forEach(stat => {
      switch (stat.key) {
        case 'count':
          calculated.count = filteredAndSortedExpenses.length;
          break;
        case 'total':
          calculated.total = filteredAndSortedExpenses.reduce((sum, e) => sum + (e.total_amount || 0), 0);
          break;
        case 'pending':
          calculated.pending = filteredAndSortedExpenses.filter(e => !e.isSettled).length;
          break;
        case 'settled':
          calculated.settled = filteredAndSortedExpenses.filter(e => e.isSettled).length;
          break;
        default:
          calculated[stat.key] = filteredAndSortedExpenses.length;
      }
    });

    return calculated;
  }, [filteredAndSortedExpenses, stats]);


  // Loading state
  if (isLoading) {
    return (
      <div className={`flex-1 overflow-y-auto bg-gray-50 p-8 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <span className="ml-3 text-gray-600">Loading group expenses...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={`flex-1 overflow-y-auto bg-gray-50 p-8 ${className}`}>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-800 mb-2">Failed to load expenses</h3>
          <p className="text-red-700 mb-4">Please check your connection and try again.</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex-1 overflow-y-auto bg-gray-50 ${className}`}>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Group Transactions</h1>
            <p className="text-gray-500 mt-1">View and manage group expenses and settlements</p>
          </div>
          <div className="flex items-center gap-3">
            {enableExport && (
              <button 
                onClick={onExport}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            )}
            {enableAddExpense && (
              <button 
                onClick={onAddExpense}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
              >
                <Plus className="w-5 h-5" />
                Add Expense
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-8">
        {/* Stats Cards */}
        {stats.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {stats.map((stat) => (
              <div key={stat.key} className="bg-white rounded-xl p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-gray-600">{stat.title}</span>
                  <div className={`w-10 h-10 ${stat.bgColor || 'bg-gray-50'} rounded-lg flex items-center justify-center`}>
                    {stat.icon}
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stat.format ? stat.format(totals[stat.key] || 0) : (totals[stat.key] || 0)}
                </div>
                <div className="text-sm text-gray-500">
                  {stat.key === 'total' ? 'Combined expenses' : 
                   stat.key === 'pending' ? 'Awaiting settlement' :
                   stat.key === 'settled' ? 'Completed' : 'In this group'}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filters and Search */}
        {(enableFiltering || enableSearch) && (
          <div className="bg-white rounded-xl p-6 border border-gray-200 mb-6">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              {enableSearch && (
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search expenses..."
                      value={searchQuery}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}
              {enableFiltering && filters.length > 1 && (
                <div className="flex items-center gap-2">
                  {filters.map((filter) => (
                    <button
                      key={filter.value}
                      onClick={() => handleFilterChange(filter.value)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        selectedFilter === filter.value
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {filter.label}
                      {filter.count !== undefined && ` (${filter.count})`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Expenses Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {paginatedExpenses.length === 0 ? (
            <div className="p-12 text-center">
              <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Expenses Found</h3>
              <p className="text-gray-600 mb-6">
                {searchQuery ? 'No expenses match your search criteria.' : 'Start tracking group expenses by adding your first one.'}
              </p>
              {enableAddExpense && (
                <button 
                  onClick={onAddExpense}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
                >
                  <Plus className="w-5 h-5" />
                  Add First Expense
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      {columns.map((column) => (
                        <th 
                          key={column.key}
                          className={`text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wider ${
                            column.width || ''
                          } ${
                            column.align === 'center' ? 'text-center' : 
                            column.align === 'right' ? 'text-right' : 'text-left'
                          }`}
                        >
                          {column.sortable && enableSorting ? (
                            <button
                              onClick={() => handleSort(column.key)}
                              className="flex items-center gap-1 hover:text-gray-800"
                            >
                              {column.label}
                              <ArrowUpDown className="w-3 h-3" />
                            </button>
                          ) : (
                            column.label
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedExpenses.map((expense) => (
                      <tr key={expense.id} className="hover:bg-gray-50 transition-colors">
                        {columns.map((column) => (
                          <td 
                            key={column.key}
                            className={`p-4 ${
                              column.align === 'center' ? 'text-center' : 
                              column.align === 'right' ? 'text-right' : 'text-left'
                            }`}
                          >
                            {column.key === 'date' && renderDate(expense.created_at, expense)}
                            {column.key === 'description' && (
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
                                  {getCategoryIcon(expense.category)}
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{expense.name}</div>
                                  <div className="text-xs text-gray-500">{expense.description}</div>
                                </div>
                              </div>
                            )}
                            {column.key === 'category' && renderCategory(expense.category, expense)}
                            {column.key === 'amount' && renderAmount(expense.total_amount, expense)}
                            {column.key === 'status' && renderStatus(expense.isSettled, expense)}
                            {column.key === 'actions' && renderActions(expense)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Enhanced Pagination */}
              {enablePagination && totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredAndSortedExpenses.length)} of {filteredAndSortedExpenses.length} expenses
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <span className="px-3 py-1 text-sm font-medium text-gray-700">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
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
  );
};

const GroupAdminTransactions: React.FC<GroupAdminTransactionsProps> = (props) => {
  // Get current user ID (you may need to adjust this based on your auth setup)
  const currentUserId = 1;

  return (
    <AdminGuard 
      groupId={props.groupId || 1} 
      userId={currentUserId}
      showLoading={true}
    >
      <TransactionsContent {...props} />
    </AdminGuard>
  );
};

export default GroupAdminTransactions;
