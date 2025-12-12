import React, { useState } from 'react';
import {
  Filter,
  Plus,
  Wallet,
  TrendingDown,
  PiggyBank,
  ShoppingCart,
  Car,
  Home,
  Heart,
  Utensils,
  BookOpen,
  MoreVertical,
  X,
  Check,
  AlertTriangle,
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import { Link } from 'react-router-dom';
import {
  useGetBudgetsQuery,
  useCreateBudgetMutation,
  useGetBudgetVsActualQuery,
  useRolloverBudgetsMutation
} from '../../features/Budgets/BudgetsApi';
import { useGetCategoriesQuery } from '../../features/Categories/categoriesApi';
import { skipToken } from '@reduxjs/toolkit/query';
import { EnumSelect } from '../../components/common/EnumSelect';
import { BUDGET_PERIOD_OPTIONS } from '../../constants/enums';
import type { EnumOption } from '../../constants/enums';
import ApiErrorBoundary from '../../components/common/ApiErrorBoundary';

export default function BudgetManagement() {
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const [showAddBudget, setShowAddBudget] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [filterPeriod, setFilterPeriod] = useState('month');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedBudgets, setSelectedBudgets] = useState<number[]>([]);

  // Form state
  const [budgetForm, setBudgetForm] = useState({
    name: '',
    category_id: 0,
    amount: '',
    period: 'monthly' as 'weekly' | 'monthly' | 'yearly',
    startDate: '',
    endDate: '',
    alertThreshold: 80,
    isActive: true
  });

  // API hooks
  const {
    data: budgets = [],
    isLoading: budgetsLoading,
    error: budgetsError,
    refetch: refetchBudgets
  } = useGetBudgetsQuery(
    currentUser?.user_id ? { userId: currentUser.user_id } : skipToken,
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

  const { data: categories = [] } = useGetCategoriesQuery(
    currentUser?.user_id ? { userId: currentUser.user_id } : skipToken,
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

  const { data: budgetVsActual = [] } = useGetBudgetVsActualQuery(
    currentUser?.user_id ? { userId: currentUser.user_id } : skipToken,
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

  const [createBudget, { isLoading: isCreating }] = useCreateBudgetMutation();
  const [rolloverBudgets, { isLoading: isRollovering }] = useRolloverBudgetsMutation();

  // Filter budgets based on UI filters
  const filteredBudgets = budgets.filter(budget => {
    const matchesPeriod = !filterPeriod || filterPeriod === 'all' || budget.period === filterPeriod;
    
    // Find budget vs actual data for status filtering
    const vsActual = budgetVsActual.find(item => item.budget_id === budget.id);
    let matchesStatus = true;
    
    if (filterStatus !== 'all' && vsActual) {
      switch (filterStatus) {
        case 'healthy':
          matchesStatus = vsActual.status === 'under_budget' && vsActual.variance_percentage < 80;
          break;
        case 'warning':
          matchesStatus = vsActual.status === 'on_budget' || (vsActual.variance_percentage >= 80 && vsActual.variance_percentage < 100);
          break;
        case 'over':
          matchesStatus = vsActual.status === 'over_budget';
          break;
      }
    }
    
    return matchesPeriod && matchesStatus;
  });

  // Calculate stats from real data
  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + (b.spent || 0), 0);
  const totalRemaining = totalBudget - totalSpent;
  const overallProgress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  // Convert categories to EnumOption format
  const categoryOptions: EnumOption[] = [
    { value: '0', label: 'Select a category' },
    ...categories
      .filter(cat => cat.type === 'expense')
      .map(cat => ({
        value: cat.id.toString(),
        label: cat.name
      }))
  ];

  // Get category icon and color mapping
  const getCategoryIcon = (categoryName: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      'Groceries': <ShoppingCart className="w-6 h-6" />,
      'Transportation': <Car className="w-6 h-6" />,
      'Housing': <Home className="w-6 h-6" />,
      'Entertainment': <Heart className="w-6 h-6" />,
      'Dining Out': <Utensils className="w-6 h-6" />,
      'Education': <BookOpen className="w-6 h-6" />
    };
    return iconMap[categoryName] || <Wallet className="w-6 h-6" />;
  };

  const getCategoryColor = (categoryName: string) => {
    const colorMap: Record<string, { bg: string; icon: string }> = {
      'Groceries': { bg: 'bg-amber-100', icon: 'text-amber-600' },
      'Transportation': { bg: 'bg-red-100', icon: 'text-red-600' },
      'Housing': { bg: 'bg-blue-100', icon: 'text-blue-600' },
      'Entertainment': { bg: 'bg-pink-100', icon: 'text-pink-600' },
      'Dining Out': { bg: 'bg-yellow-100', icon: 'text-yellow-600' },
      'Education': { bg: 'bg-purple-100', icon: 'text-purple-600' }
    };
    return colorMap[categoryName] || { bg: 'bg-gray-100', icon: 'text-gray-600' };
  };

  // Get budget status from vsActual data
  const getBudgetStatus = (budgetId: number) => {
    const vsActual = budgetVsActual.find(item => item.budget_id === budgetId);
    if (!vsActual) return { status: 'unknown', statusText: 'Unknown', statusColor: 'bg-gray-100 text-gray-700' };

    const percentage = (vsActual.actual_spent / vsActual.budgeted_amount) * 100;
    
    if (percentage >= 100) {
      return { 
        status: 'danger', 
        statusText: 'Over Budget', 
        statusColor: 'bg-red-100 text-red-700' 
      };
    } else if (percentage >= 80) {
      return { 
        status: 'warning', 
        statusText: 'High Usage', 
        statusColor: 'bg-amber-100 text-amber-700' 
      };
    } else {
      return { 
        status: 'success', 
        statusText: 'Healthy', 
        statusColor: 'bg-emerald-100 text-emerald-700' 
      };
    }
  };

  const handleSubmit = async () => {
    if (!budgetForm.name.trim() || !budgetForm.category_id || !budgetForm.amount || !budgetForm.startDate) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      await createBudget({
        name: budgetForm.name,
        category_id: budgetForm.category_id,
        amount: parseFloat(budgetForm.amount),
        period: budgetForm.period,
        startDate: budgetForm.startDate,
        endDate: budgetForm.endDate || undefined,
        alertThreshold: budgetForm.alertThreshold,
        isActive: budgetForm.isActive,
        user_id: currentUser?.user_id || 0
      }).unwrap();
      
      setShowAddBudget(false);
      setBudgetForm({
        name: '',
        category_id: 0,
        amount: '',
        period: 'monthly',
        startDate: '',
        endDate: '',
        alertThreshold: 80,
        isActive: true
      });
      refetchBudgets();
      
      // Show success message
      alert('Budget created successfully!');
    } catch (error: any) {
      console.error('Failed to create budget:', error);
      
      // More specific error message
      const errorMessage = error?.data?.message ||
                          error?.message ||
                          'Failed to create budget. Please check your input and try again.';
      alert(`Error: ${errorMessage}`);
    }
  };

  const handleRollover = async () => {
    if (selectedBudgets.length === 0) {
      alert('Please select budgets to rollover');
      return;
    }

    try {
      await rolloverBudgets({
        budget_ids: selectedBudgets,
        rollover_type: 'full'
      }).unwrap();
      
      alert('Budgets rolled over successfully!');
      setSelectedBudgets([]);
      refetchBudgets();
    } catch (error) {
      console.error('Failed to rollover budgets:', error);
      alert('Failed to rollover budgets. Please try again.');
    }
  };

  const handleFilterApply = () => {
    setShowFilter(false);
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 100) return 'bg-red-500';
    if (progress >= 80) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  // Loading state
  if (budgetsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="h-10 bg-gray-200 rounded w-64 mb-6 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-96 mb-8 animate-pulse"></div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className="h-4 bg-gray-200 rounded w-32 mb-4 animate-pulse"></div>
                <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (budgetsError) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Budgets</h2>
          <p className="text-gray-600 mb-6">There was an error loading your budgets data.</p>
          <button 
            onClick={() => refetchBudgets()}
            className="flex items-center space-x-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry Loading</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Budget Management</h1>
            <p className="text-gray-600 mt-1">Track and manage your spending across categories</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowFilter(true)}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              <Filter className="w-4 h-4" />
              <span>Filter</span>
            </button>
            {selectedBudgets.length > 0 && (
              <button
                onClick={handleRollover}
                disabled={isRollovering}
                className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition disabled:opacity-50"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Rollover Selected ({selectedBudgets.length})</span>
              </button>
            )}
            <button
              onClick={() => setShowAddBudget(true)}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Budget</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-600">Total Budget</span>
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <Wallet className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900 mb-2">${totalBudget.toLocaleString()}</div>
          <p className="text-sm text-gray-500">Allocated for this period</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-600">Total Spent</span>
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900 mb-2">${totalSpent.toLocaleString()}</div>
          <p className="text-sm text-gray-500 mb-3">{overallProgress.toFixed(1)}% of total budget</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600">Budget Progress</span>
              <span className="font-semibold text-emerald-600">{overallProgress.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${getProgressColor(overallProgress)}`}
                style={{ width: `${Math.min(overallProgress, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-600">Remaining</span>
            <div className="w-10 h-10 bg-cyan-100 rounded-xl flex items-center justify-center">
              <PiggyBank className="w-5 h-5 text-cyan-600" />
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900 mb-2">${totalRemaining.toLocaleString()}</div>
          <p className="text-sm text-gray-500">Available to spend</p>
        </div>
      </div>

      {/* Active Budgets Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Active Budgets</h2>
          <div className="text-sm text-gray-500">
            {filteredBudgets.length} of {budgets.length} budgets
          </div>
        </div>

        {filteredBudgets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Wallet className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Budgets Found</h3>
            <p className="text-gray-500 mb-6">
              {budgets.length === 0 
                ? "You haven't created any budgets yet."
                : "No budgets match your current filters."
              }
            </p>
            <button 
              onClick={() => setShowAddBudget(true)}
              className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
            >
              Create Your First Budget
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBudgets.map((budget) => {
              const vsActual = budgetVsActual.find(item => item.budget_id === budget.id);
              const progress = vsActual ? (vsActual.actual_spent / vsActual.budgeted_amount) * 100 : 0;
              const budgetStatus = getBudgetStatus(budget.id);
              const categoryColor = getCategoryColor(budget.category_name || '');
              const spent = budget.spent || 0;
              const remaining = budget.amount - spent;
              
              return (
                <div key={budget.id} className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`w-12 h-12 ${categoryColor.bg} rounded-xl flex items-center justify-center ${categoryColor.icon}`}>
                        {getCategoryIcon(budget.category_name || '')}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{budget.name}</h3>
                        <p className="text-xs text-gray-500">{budget.category_name}</p>
                      </div>
                    </div>
                    <div className="relative">
                      <button className="text-gray-400 hover:text-gray-600">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Budget</p>
                      <p className="text-base font-bold text-gray-900">${budget.amount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Spent</p>
                      <p className="text-base font-bold text-red-600">${spent.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Remaining</p>
                      <p className={`text-base font-bold ${remaining >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        ${Math.abs(remaining).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Spending Progress</span>
                      <span className={`font-semibold ${
                        progress >= 100 ? 'text-red-600' : progress >= 80 ? 'text-amber-600' : 'text-emerald-600'
                      }`}>
                        {progress.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getProgressColor(progress)}`}
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className={`flex items-center space-x-1 px-3 py-1 rounded-full ${budgetStatus.statusColor} text-xs font-medium`}>
                      {budgetStatus.status === 'warning' || budgetStatus.status === 'danger' ? (
                        <AlertTriangle className="w-3 h-3" />
                      ) : (
                        <Check className="w-3 h-3" />
                      )}
                      <span>{budgetStatus.statusText}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={selectedBudgets.includes(budget.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedBudgets([...selectedBudgets, budget.id]);
                          } else {
                            setSelectedBudgets(selectedBudgets.filter(id => id !== budget.id));
                          }
                        }}
                        className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <Link 
                        to={`/dashboard/budgets/${budget.id}`}
                        className="text-sm font-medium text-emerald-600 hover:text-emerald-700 flex items-center space-x-1"
                      >
                        <span>View</span>
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Budget Modal */}
      {showAddBudget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add New Budget</h2>
              <button
                onClick={() => setShowAddBudget(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Budget Name</label>
                <input
                  type="text"
                  value={budgetForm.name}
                  onChange={(e) => setBudgetForm({ ...budgetForm, name: e.target.value })}
                  placeholder="e.g., Monthly Groceries"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <EnumSelect
                value={budgetForm.category_id.toString()}
                onChange={(value) => setBudgetForm({ ...budgetForm, category_id: parseInt(value) })}
                options={categoryOptions}
                label="Category"
                placeholder="Select a category"
                required
                className=""
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Budget Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-gray-500">$</span>
                  <input
                    type="number"
                    value={budgetForm.amount}
                    onChange={(e) => setBudgetForm({ ...budgetForm, amount: e.target.value })}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              <EnumSelect
                value={budgetForm.period}
                onChange={(value) => setBudgetForm({ ...budgetForm, period: value as 'weekly' | 'monthly' | 'yearly' })}
                options={BUDGET_PERIOD_OPTIONS}
                label="Period"
                placeholder="Select period"
                required
                className=""
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={budgetForm.startDate}
                  onChange={(e) => setBudgetForm({ ...budgetForm, startDate: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date (Optional)</label>
                <input
                  type="date"
                  value={budgetForm.endDate}
                  onChange={(e) => setBudgetForm({ ...budgetForm, endDate: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Alert Threshold (%)</label>
                <input
                  type="number"
                  value={budgetForm.alertThreshold}
                  onChange={(e) => setBudgetForm({ ...budgetForm, alertThreshold: parseInt(e.target.value) })}
                  placeholder="80"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  min="0"
                  max="100"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddBudget(false)}
                  className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isCreating}
                  className="flex-1 px-4 py-3 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition disabled:opacity-50"
                >
                  {isCreating ? 'Creating...' : 'Create Budget'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      {showFilter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Filter Budgets</h2>
              <button
                onClick={() => setShowFilter(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Period</label>
                <div className="grid grid-cols-2 gap-3">
                  {['all', 'week', 'month', 'year'].map((period) => (
                    <button
                      key={period}
                      onClick={() => setFilterPeriod(period)}
                      className={`px-4 py-3 text-sm font-medium rounded-lg transition ${
                        filterPeriod === period
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {period === 'all' ? 'All' : period.charAt(0).toUpperCase() + period.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Status</label>
                <div className="space-y-2">
                  {[
                    { value: 'all', label: 'All Budgets' },
                    { value: 'healthy', label: 'Healthy (< 80%)' },
                    { value: 'warning', label: 'High Usage (80-100%)' },
                    { value: 'over', label: 'Over Budget (> 100%)' }
                  ].map((status) => (
                    <button
                      key={status.value}
                      onClick={() => setFilterStatus(status.value)}
                      className={`w-full px-4 py-3 text-sm font-medium text-left rounded-lg transition ${
                        filterStatus === status.value
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => {
                    setFilterPeriod('month');
                    setFilterStatus('all');
                  }}
                  className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                >
                  Reset
                </button>
                <button
                  onClick={handleFilterApply}
                  className="flex-1 px-4 py-3 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}