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
  RefreshCw,
  Loader2
} from 'lucide-react';
import AdminGuard from '../../components/group-admin/AdminGuard';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import { useGetCategoriesQuery } from '../../features/Categories/categoriesApi';
import { 
  useGetBudgetsQuery,
  useGetBudgetVsActualQuery,
  useCreateBudgetMutation,
  useRolloverBudgetsMutation
} from '../../features/Budgets/BudgetsApi';
import { formatCurrency } from '../../utils/formatters';

interface GroupAdminBudgetsProps {
  groupId?: number;
}

const BudgetsContent: React.FC<GroupAdminBudgetsProps> = () => {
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
    period: 'monthly' as 'monthly' | 'weekly' | 'yearly',
    start_date: '',
    end_date: '',
    rollover_enabled: false
  });

  // API hooks - using user_id for now, would use groupId with group-specific API
  const userId = currentUser?.user_id || 0;
  
  const { 
    data: budgets = [], 
    isLoading: budgetsLoading, 
    error: budgetsError,
    refetch: refetchBudgets 
  } = useGetBudgetsQuery(undefined, {
    skip: !userId
  });

  const { data: categories = [] } = useGetCategoriesQuery(undefined, {
    skip: !userId
  });

  const { data: budgetVsActual = [] } = useGetBudgetVsActualQuery(undefined, {
    skip: !userId
  });

  const [createBudget, { isLoading: isCreating }] = useCreateBudgetMutation();
  const [rolloverBudgets, { isLoading: isRollovering }] = useRolloverBudgetsMutation();

  // Filter budgets
  const filteredBudgets = budgets.filter((budget: any) => {
    const matchesPeriod = !filterPeriod || filterPeriod === 'all' || budget.period === filterPeriod;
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

  // Calculate stats
  const totalBudget = budgets.reduce((sum: number, b: any) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum: number, b: any) => sum + b.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const overallProgress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  // Category helpers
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

  const getBudgetStatus = (budgetId: number) => {
    const vsActual = budgetVsActual.find(item => item.budget_id === budgetId);
    if (!vsActual) return { status: 'unknown', statusText: 'Unknown', statusColor: 'bg-gray-100 text-gray-700' };

    const percentage = (vsActual.actual_spent / vsActual.budgeted_amount) * 100;
    
    if (percentage >= 100) {
      return { status: 'danger', statusText: 'Over Budget', statusColor: 'bg-red-100 text-red-700' };
    } else if (percentage >= 80) {
      return { status: 'warning', statusText: 'High Usage', statusColor: 'bg-amber-100 text-amber-700' };
    } else {
      return { status: 'success', statusText: 'Healthy', statusColor: 'bg-emerald-100 text-emerald-700' };
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 100) return 'bg-red-500';
    if (progress >= 80) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const handleSubmit = async () => {
    if (!budgetForm.name.trim() || !budgetForm.category_id || !budgetForm.amount || !budgetForm.start_date) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      await createBudget({
        name: budgetForm.name,
        category_id: budgetForm.category_id,
        amount: parseFloat(budgetForm.amount),
        period: budgetForm.period,
        start_date: budgetForm.start_date,
        end_date: budgetForm.end_date || undefined,
        rollover_enabled: budgetForm.rollover_enabled,
        user_id: userId
      }).unwrap();
      
      setShowAddBudget(false);
      setBudgetForm({
        name: '',
        category_id: 0,
        amount: '',
        period: 'monthly',
        start_date: '',
        end_date: '',
        rollover_enabled: false
      });
      refetchBudgets();
    } catch (error) {
      console.error('Failed to create budget:', error);
      alert('Failed to create budget. Please try again.');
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

  // Loading state
  if (budgetsLoading) {
    return (
      <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <span className="ml-3 text-gray-600">Loading budgets...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (budgetsError) {
    return (
      <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-md mx-auto">
          <AlertTriangle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-800 mb-2">Unable to Load Budgets</h3>
          <p className="text-red-700 mb-4">There was an error loading your budgets data.</p>
          <button 
            onClick={() => refetchBudgets()}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Group Budgets</h1>
              <p className="text-gray-600 mt-1">Track and manage group spending across categories</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilter(true)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                <Filter className="w-4 h-4" />
                Filter
              </button>
              {selectedBudgets.length > 0 && (
                <button
                  onClick={handleRollover}
                  disabled={isRollovering}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition disabled:opacity-50"
                >
                  <RefreshCw className="w-4 h-4" />
                  Rollover ({selectedBudgets.length})
                </button>
              )}
              <button
                onClick={() => setShowAddBudget(true)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
              >
                <Plus className="w-4 h-4" />
                Add Budget
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">Total Budget</span>
              <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                <Wallet className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{formatCurrency(totalBudget)}</div>
            <p className="text-sm text-gray-500">Allocated for this period</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">Total Spent</span>
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
            </div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{formatCurrency(totalSpent)}</div>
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

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">Remaining</span>
              <div className="w-10 h-10 bg-cyan-100 rounded-xl flex items-center justify-center">
                <PiggyBank className="w-5 h-5 text-cyan-600" />
              </div>
            </div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{formatCurrency(totalRemaining)}</div>
            <p className="text-sm text-gray-500">Available to spend</p>
          </div>
        </div>

        {/* Budgets Grid */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Active Budgets</h2>
          <div className="text-sm text-gray-500">{filteredBudgets.length} of {budgets.length} budgets</div>
        </div>

        {filteredBudgets.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Wallet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Budgets Found</h3>
            <p className="text-gray-500 mb-6">
              {budgets.length === 0 
                ? "You haven't created any budgets yet."
                : "No budgets match your current filters."
              }
            </p>
            <button 
              onClick={() => setShowAddBudget(true)}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Create Your First Budget
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBudgets.map((budget: any) => {
              const vsActual = budgetVsActual.find(item => item.budget_id === budget.id);
              const progress = vsActual ? (vsActual.actual_spent / vsActual.budgeted_amount) * 100 : 0;
              const budgetStatus = getBudgetStatus(budget.id);
              const categoryColor = getCategoryColor(budget.category_name || '');
              
              return (
                <div key={budget.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 ${categoryColor.bg} rounded-xl flex items-center justify-center ${categoryColor.icon}`}>
                        {getCategoryIcon(budget.category_name || '')}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{budget.name}</h3>
                        <p className="text-xs text-gray-500">{budget.category_name}</p>
                      </div>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Budget</p>
                      <p className="text-base font-bold text-gray-900">{formatCurrency(budget.amount)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Spent</p>
                      <p className="text-base font-bold text-red-600">{formatCurrency(budget.spent)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Remaining</p>
                      <p className={`text-base font-bold ${budget.remaining >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {formatCurrency(Math.abs(budget.remaining))}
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
                    <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${budgetStatus.statusColor} text-xs font-medium`}>
                      {budgetStatus.status === 'warning' || budgetStatus.status === 'danger' ? (
                        <AlertTriangle className="w-3 h-3" />
                      ) : (
                        <Check className="w-3 h-3" />
                      )}
                      <span>{budgetStatus.statusText}</span>
                    </div>
                    <div className="flex items-center gap-2">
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
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <button className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                        <span>View</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add Budget Modal */}
        {showAddBudget && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Add New Budget</h2>
                <button onClick={() => setShowAddBudget(false)} className="text-gray-400 hover:text-gray-600">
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={budgetForm.category_id}
                    onChange={(e) => setBudgetForm({ ...budgetForm, category_id: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={0}>Select a category</option>
                    {categories.filter((cat: any) => cat.type === 'expense').map((cat: any) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Budget Amount</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-gray-500">$</span>
                    <input
                      type="number"
                      value={budgetForm.amount}
                      onChange={(e) => setBudgetForm({ ...budgetForm, amount: e.target.value })}
                      placeholder="0.00"
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Period</label>
                  <select
                    value={budgetForm.period}
                    onChange={(e) => setBudgetForm({ ...budgetForm, period: e.target.value as 'monthly' | 'weekly' | 'yearly' })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={budgetForm.start_date}
                    onChange={(e) => setBudgetForm({ ...budgetForm, start_date: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="rollover"
                    checked={budgetForm.rollover_enabled}
                    onChange={(e) => setBudgetForm({ ...budgetForm, rollover_enabled: e.target.checked })}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="rollover" className="ml-2 text-sm text-gray-700">
                    Enable budget rollover
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowAddBudget(false)}
                    className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={isCreating}
                    className="flex-1 px-4 py-3 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition disabled:opacity-50"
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
                <button onClick={() => setShowFilter(false)} className="text-gray-400 hover:text-gray-600">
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
                            ? 'bg-indigo-600 text-white'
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
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {status.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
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
                    onClick={() => setShowFilter(false)}
                    className="flex-1 px-4 py-3 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const GroupAdminBudgets: React.FC<GroupAdminBudgetsProps> = (props) => {
  // Get current user ID (you may need to adjust this based on your auth setup)
  const currentUserId = 1;

  return (
    <AdminGuard 
      groupId={props.groupId || 1} 
      userId={currentUserId}
      showLoading={true}
    >
      <BudgetsContent {...props} />
    </AdminGuard>
  );
};

export default GroupAdminBudgets;
