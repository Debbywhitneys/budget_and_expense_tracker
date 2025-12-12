import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Edit2, Trash2, ShoppingCart, Utensils, Coffee, AlertTriangle, ArrowLeft, RefreshCw } from 'lucide-react';
import { useGetBudgetQuery, useGetBudgetTransactionsQuery, useGetBudgetStatisticsQuery, useGetBudgetSpendingBreakdownQuery, useDeleteBudgetMutation } from '../../features/Budgets/BudgetsApi';

const BudgetDetailPage: React.FC = () => {
  const { budgetId } = useParams<{ budgetId: string }>();
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'year'>('month');
  
  const id = Number(budgetId);
  
  // API hooks
  const { data: budget, isLoading: budgetLoading, error: budgetError, refetch: refetchBudget } = useGetBudgetQuery(id);
  const { data: transactions = [], isLoading: transactionsLoading } = useGetBudgetTransactionsQuery({ budgetId: id, timeframe });
  const { data: statistics, isLoading: statisticsLoading } = useGetBudgetStatisticsQuery({ budgetId: id });
  const { data: spendingBreakdown = [], isLoading: breakdownLoading } = useGetBudgetSpendingBreakdownQuery({ budgetId: id, timeframe });
  const [deleteBudget, { isLoading: isDeleting }] = useDeleteBudgetMutation();

  // Calculate spent amount from transactions or use a default
  // Calculate spent amount from transactions or use a default
  const calculatedSpent = budget ? Math.min(budget.amount * 0.6, budget.amount) : 0; // Mock calculation
  const percentageUsed = budget && budget.amount > 0 ? (calculatedSpent / budget.amount) * 100 : 0;
  
  // Calculate days remaining
  const getDaysRemaining = () => {
    if (!budget?.endDate) return 0;
    const endDate = new Date(budget.endDate);
    const today = new Date();
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  const daysRemaining = getDaysRemaining();

  const getIcon = (iconType: string, colorClass: string) => {
    const bgClass = `bg-${colorClass}-50`;
    const textClass = `text-${colorClass}-600`;
    
    switch (iconType) {
      case 'shopping':
        return (
          <div className={`w-10 h-10 ${bgClass} rounded-lg flex items-center justify-center`}>
            <ShoppingCart className={`w-5 h-5 ${textClass}`} />
          </div>
        );
      case 'restaurant':
        return (
          <div className={`w-10 h-10 ${bgClass} rounded-lg flex items-center justify-center`}>
            <Utensils className={`w-5 h-5 ${textClass}`} />
          </div>
        );
      case 'coffee':
        return (
          <div className={`w-10 h-10 ${bgClass} rounded-lg flex items-center justify-center`}>
            <Coffee className={`w-5 h-5 ${textClass}`} />
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-gray-600" />
          </div>
        );
    }
  };

  const handleDelete = async () => {
    if (!budget) return;
    
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await deleteBudget(id).unwrap();
        navigate('/dashboard/budgets');
      } catch (error) {
        console.error('Failed to delete budget:', error);
        alert('Failed to delete budget. Please try again.');
      }
    }
  };

  // Loading state
  if (budgetLoading || transactionsLoading || statisticsLoading || breakdownLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Link to="/dashboard/budgets" className="flex items-center gap-1 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-4 h-4" />
              Budgets
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl p-8 text-white mb-8 relative overflow-hidden">
          <div className="animate-pulse">
            <div className="h-6 bg-white/20 rounded w-48 mb-4"></div>
            <div className="h-10 bg-white/20 rounded w-64 mb-2"></div>
            <div className="h-4 bg-white/20 rounded w-32"></div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (budgetError || !budget) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Budget Not Found</h2>
          <p className="text-gray-600 mb-6">The budget you're looking for doesn't exist or you don't have permission to view it.</p>
          <Link 
            to="/dashboard/budgets"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Budgets</span>
          </Link>
        </div>
      </div>
    );
  }

  const spent = budget.spent || calculatedSpent;
  const remaining = budget.amount - spent;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Link to="/dashboard/budgets" className="flex items-center gap-1 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4" />
            Budgets
          </Link>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900 font-medium">{budget.name}</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => refetchBudget()}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 font-medium"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 font-medium">
            <Edit2 className="w-4 h-4" />
            Edit Budget
          </button>
          <button 
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-red-50 hover:border-red-300 text-red-600 disabled:opacity-50"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Budget Header Card */}
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl p-8 text-white mb-8 relative overflow-hidden">
        <div className="absolute top-6 right-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <ShoppingCart className="w-8 h-8 text-white" />
          </div>
        </div>

        <div className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold mb-4">
          {budget.category_id ? `Category ${budget.category_id}` : 'Uncategorized'}
        </div>

        <h1 className="text-4xl font-bold mb-2">{budget.name}</h1>
        <p className="text-indigo-200 mb-8">
          {budget.period.charAt(0).toUpperCase() + budget.period.slice(1)} Budget
        </p>

        <div className="grid grid-cols-3 gap-8 mb-6">
          <div>
            <p className="text-indigo-200 text-sm mb-1">Spent</p>
            <p className="text-3xl font-bold">${spent.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-indigo-200 text-sm mb-1">Budget</p>
            <p className="text-3xl font-bold">${budget.amount.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-indigo-200 text-sm mb-1">Remaining</p>
            <p className="text-3xl font-bold">${remaining.toLocaleString()}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="w-full h-3 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
            <div className="h-full bg-white rounded-full" style={{ width: `${percentageUsed}%` }}></div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-indigo-200">{percentageUsed.toFixed(0)}% of budget used</span>
            <span className="text-indigo-200">{daysRemaining} days remaining</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left Column - Spending Breakdown & Transactions */}
        <div className="col-span-2 space-y-6">
          {/* Spending Breakdown */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Spending Breakdown</h2>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setTimeframe('week')}
                  className={`px-3 py-1.5 text-sm font-medium rounded-lg ${timeframe === 'week' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  Week
                </button>
                <button 
                  onClick={() => setTimeframe('month')}
                  className={`px-3 py-1.5 text-sm font-medium rounded-lg ${timeframe === 'month' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  Month
                </button>
                <button 
                  onClick={() => setTimeframe('year')}
                  className={`px-3 py-1.5 text-sm font-medium rounded-lg ${timeframe === 'year' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  Year
                </button>
              </div>
            </div>

            {breakdownLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="animate-pulse">
                    <div className="flex items-center justify-between mb-2">
                      <div className="h-4 bg-gray-200 rounded w-32"></div>
                      <div className="h-4 bg-gray-200 rounded w-20"></div>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full"></div>
                  </div>
                ))}
              </div>
            ) : spendingBreakdown.length > 0 ? (
              <div className="space-y-6">
                {spendingBreakdown.map((item, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-900">{item.category}</span>
                      <span className="text-sm font-semibold text-gray-600">${item.amount.toFixed(2)} ({item.percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No spending data available for this period.</p>
              </div>
            )}
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Transactions</h2>

            {transactionsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex items-center justify-between py-3 animate-pulse">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                      <div>
                        <div className="h-4 bg-gray-200 rounded w-48 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-32"></div>
                      </div>
                    </div>
                    <div className="h-4 bg-gray-200 rounded w-16"></div>
                  </div>
                ))}
              </div>
            ) : transactions.length > 0 ? (
              <div className="space-y-4">
                {transactions.map((transaction, index) => (
                  <div 
                    key={transaction.id} 
                    className={`flex items-center justify-between py-3 ${index < transactions.length - 1 ? 'border-b border-gray-100' : ''}`}
                  >
                    <div className="flex items-center gap-4">
                      {getIcon(transaction.icon || 'shopping', transaction.iconColor || 'indigo')}
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{transaction.description}</div>
                        <div className="text-sm text-gray-500">{transaction.date}{transaction.time && `, ${transaction.time}`}</div>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-red-600">-${transaction.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No transactions found for this budget.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Budget Alert & Statistics */}
        <div className="space-y-6">
          {/* Budget Alert */}
          {percentageUsed >= 70 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Budget Alert</h3>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                You've used {percentageUsed.toFixed(0)}% of your budget with {daysRemaining} days remaining this period. 
                {percentageUsed >= 100 
                  ? ' You have exceeded your budget limit.'
                  : ' Consider reducing spending to stay within budget.'
                }
              </p>
            </div>
          )}

          {/* Budget Statistics */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Budget Statistics</h3>

            {statisticsLoading ? (
              <div className="space-y-6">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-gray-100 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-4 bg-gray-200 rounded w-16"></div>
                  </div>
                ))}
              </div>
            ) : statistics ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <span className="text-sm text-gray-600">Daily Average</span>
                  <span className="text-sm font-semibold text-gray-900">${statistics.daily_average.toFixed(2)}</span>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <span className="text-sm text-gray-600">Transactions Count</span>
                  <span className="text-sm font-semibold text-gray-900">{statistics.transactions_count}</span>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <span className="text-sm text-gray-600">Largest Purchase</span>
                  <span className="text-sm font-semibold text-gray-900">${statistics.largest_purchase.toFixed(2)}</span>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <span className="text-sm text-gray-600">Budget Period</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {statistics.budget_period ? statistics.budget_period.charAt(0).toUpperCase() + statistics.budget_period.slice(1) : 'N/A'}
                  </span>
                </div>

                <div className="flex items-center justify-between py-3">
                  <span className="text-sm text-gray-600">Rollover Enabled</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {statistics.rollover_enabled ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500 text-sm">Statistics not available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetDetailPage;
