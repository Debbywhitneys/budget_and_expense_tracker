import React, { useState } from 'react';
import {
  Home as HomeIcon,
  PieChart,
  TrendingUp,
  ShoppingCart,
  AlertCircle,
  Loader2,
  Target,
  CreditCard,
  Bell,
  Download,
  ChevronRight,
  PiggyBank,
  BarChart3,
  TrendingDown
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useGetDashboardSummaryQuery } from '../../features/Analytics/AnalyticsApi';
import { useGetFinancialGoalsQuery } from '../../features/FinancialGoals/FinancialGoalsApi';
import { useGetBudgetsQuery, useGetBudgetAlertsQuery } from '../../features/Budgets/BudgetsApi';
import { useGetAccountsQuery } from '../../features/Accounts/AccountsApi';
import { useGetCategoriesQuery } from '../../features/Categories/categoriesApi';
import { useGetRecentTransactionsQuery } from '../../features/Transactions/TransactionsApi';
import { useGetNotificationsQuery } from '../../features/Notifications/NotificationsApi';
import type { RootState } from '../../app/store';
import TransactionModal from '../../components/user/transactions/TransactionModal';
import QuickActionsPanel from '../../components/user/transactions/QuickActionsPanel';
import SpendingChart from '../../components/user/transactions/SpendingChart';
import { formatCurrency, formatPercentage, formatDate } from '../../utils/formatters';

const Home: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  
  // Fetch all data
  const { 
    data: dashboardSummary, 
    isLoading: summaryLoading, 
    error: summaryError,
    refetch: refetchDashboard 
  } = useGetDashboardSummaryQuery(user?.user_id ? user.user_id : skipToken);
  
  const { data: accounts = [] } = useGetAccountsQuery();
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: goals = [], isLoading: goalsLoading } = useGetFinancialGoalsQuery();
  const { data: budgets = [], isLoading: budgetsLoading } = useGetBudgetsQuery();
  const { data: notifications = [], refetch: refetchNotifications } = useGetNotificationsQuery();
  const { data: budgetAlerts = [] } = useGetBudgetAlertsQuery();
  const { data: recentTransactions = [], refetch: refetchTransactions } = useGetRecentTransactionsQuery({
    userId: user?.user_id || 0,
    limit: 5
  });
  
  // Transaction creation is not available in the current backend API
  // Transactions are read-only through analytics endpoints

  // Unified refresh function
  const refreshDashboard = () => {
    refetchDashboard();
    refetchNotifications();
    refetchTransactions();
  };

  // Transform data for UI
  const stats = React.useMemo(() => {
    if (!dashboardSummary) return [];
    
    const currentMonth = dashboardSummary.current_month || {};
    const previousMonth = dashboardSummary.previous_month || {};
    const budgetSummary = dashboardSummary.budget_summary || {};
    
    // Calculate changes
    const incomeChange = previousMonth.income ?
      ((currentMonth.income - previousMonth.income) / previousMonth.income) * 100 : 0;
    const savingsRateChange = currentMonth.savings_rate && previousMonth.savings_rate ?
      currentMonth.savings_rate - previousMonth.savings_rate : 0;
    
    return [
      { 
        title: "Net Worth", 
        value: formatCurrency((currentMonth.income || 0) - (currentMonth.expense || 0)),
        change: `${incomeChange >= 0 ? '+' : ''}${formatPercentage(incomeChange)} from last month`, 
        isPositive: incomeChange >= 0,
        icon: HomeIcon, 
        bgColor: "bg-blue-500",
        trend: incomeChange >= 0 ? 'up' : 'down'
      },
      { 
        title: "Monthly Income", 
        value: formatCurrency(currentMonth.income || 0),
        change: `${formatCurrency(currentMonth.income || 0)} this month`, 
        isPositive: true, 
        icon: CreditCard, 
        bgColor: "bg-green-500",
        trend: 'up'
      },
      { 
        title: "Monthly Expenses", 
        value: formatCurrency(currentMonth.expense || 0),
        change: `${formatCurrency(budgetSummary.percentage_used || 0)}% of budget used`, 
        isPositive: false, 
        icon: TrendingDown, 
        bgColor: "bg-red-500",
        trend: 'down'
      },
      { 
        title: "Savings Rate", 
        value: formatPercentage(currentMonth.savings_rate || 0),
        change: `${formatPercentage(Math.abs(savingsRateChange))} from last month`, 
        isPositive: savingsRateChange >= 0, 
        icon: PiggyBank, 
        bgColor: "bg-yellow-500",
        trend: savingsRateChange >= 0 ? 'up' : 'down'
      }
    ];
  }, [dashboardSummary]);

  // Process goals for display
  const activeGoals = React.useMemo(() =>
    goals
      .filter(goal => !goal.isAchieved)
      .slice(0, 3)
      .map(goal => ({
        id: goal.id,
        name: goal.description,
        saved: goal.currentAmount || 0,
        goal: goal.targetAmount,
        percentage: Math.round(((goal.currentAmount || 0) / goal.targetAmount) * 100),
        deadline: goal.deadline,
        color: goal.priority === 'high' ? 'bg-red-500' :
               goal.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
      }))
  , [goals]);

  // Process budgets for display
  const activeBudgets = React.useMemo(() =>
    budgets
      .filter(budget => budget.isActive !== false)
      .slice(0, 3)
      .map(budget => {
        const spent = budget.spent || 0;
        const total = budget.amount || 1;
        const percentage = Math.min((spent / total) * 100, 100);
        const isOver = percentage >= 90;
        
        return {
          id: budget.id,
          name: budget.name || budget.category_name,
          spent,
          total,
          percentage,
          remaining: total - spent,
          isOver,
          color: isOver ? 'bg-red-500' : 'bg-blue-500'
        };
      })
  , [budgets]);

  // Process notifications
  const unreadNotifications = React.useMemo(() =>
    notifications.filter(n => !n.isRead).slice(0, 3)
  , [notifications]);

  // Handle transaction creation - feature not available in current backend
  // Handle transaction creation - feature not available in current backend
  const handleTransactionSubmit = async () => {
    // Show message that transaction creation is not available
    alert('Transaction creation is not available in the current version. Transactions are read-only for now.');
    setIsTransactionModalOpen(false);
  };

  // Loading state
  if (summaryLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading your financial dashboard...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (summaryError) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-800 mb-2">Failed to load dashboard</h3>
            <p className="text-red-700">Please check your connection and try again.</p>
            <button 
              onClick={refreshDashboard}
              className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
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
            <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.fullName || 'User'}!</h1>
            <p className="text-gray-500 mt-1">{formatDate(new Date())} • Your financial overview</p>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Period Selector */}
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              {(['week', 'month', 'year'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    selectedPeriod === period
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </button>
              ))}
            </div>
            
            {/* Notifications */}
            <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg">
              <Bell className="w-5 h-5" />
              {unreadNotifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {unreadNotifications.length}
                </span>
              )}
            </button>
            
            {/* Quick Add Button */}
            <button 
              onClick={() => setIsTransactionModalOpen(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl active:scale-[0.98]"
              aria-label="Add new transaction"
            >
              <span className="text-xl font-bold" aria-hidden="true">+</span>
              Quick Add
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Alerts Section */}
          {(budgetAlerts.length > 0 || unreadNotifications.length > 0) && (
            <div className="mb-8 space-y-4">
              {/* Budget Alerts */}
              {budgetAlerts.length > 0 && (
                <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="bg-yellow-500 p-2 rounded-lg">
                      <AlertCircle className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-yellow-800 mb-3">Budget Alerts</h3>
                      <div className="space-y-2">
                        {budgetAlerts.slice(0, 2).map((alert) => (
                          <div key={alert.id} className="text-sm">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-yellow-900">{alert.message}</span>
                              <span className="text-xs font-bold text-yellow-700 px-2 py-1 bg-yellow-200 rounded-full">
                                {alert.percentage}% used
                              </span>
                            </div>
                            <div className="mt-1 w-full bg-yellow-200 rounded-full h-1.5">
                              <div 
                                className="bg-yellow-500 h-1.5 rounded-full transition-all"
                                style={{ width: `${Math.min(alert.percentage, 100)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Recent Notifications */}
              {unreadNotifications.length > 0 && (
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-500 p-2 rounded-lg">
                      <Bell className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold text-blue-800">Recent Notifications</h3>
                        <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                          View all
                        </button>
                      </div>
                      <div className="space-y-2">
                        {unreadNotifications.map((notification) => (
                          <div key={notification.id} className="text-sm bg-white/50 rounded-lg p-3">
                            <div className="font-medium text-blue-900">{notification.title}</div>
                            <p className="text-blue-700 text-xs mt-1">{notification.message}</p>
                            <div className="text-blue-500 text-xs mt-2">
                              {formatDate(notification.createdAt)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <div 
                key={index} 
                className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <span className="text-gray-600 text-sm font-medium">{stat.title}</span>
                  <div className={`${stat.bgColor} w-10 h-10 rounded-xl flex items-center justify-center`}>
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="flex items-center gap-2">
                  <div className={`flex items-center gap-1 text-sm font-medium ${
                    stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.trend === 'up' ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    {stat.change}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts and Recent Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Spending Chart */}
            <div className="col-span-2 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Spending Overview</h2>
                  <p className="text-gray-500 text-sm">Last {selectedPeriod}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-medium hover:bg-blue-100">
                    <BarChart3 className="w-4 h-4" />
                    Details
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="h-72">
                <SpendingChart period={selectedPeriod} />
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recent Transactions</h2>
                <button className="text-blue-600 font-semibold text-sm hover:text-blue-700 flex items-center gap-1">
                  View All
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-4">
                {recentTransactions.length > 0 ? recentTransactions.map((transaction) => (
                  <div 
                    key={transaction.id} 
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className={`${
                      transaction.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    } w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0`}>
                      {transaction.type === 'income' ? (
                        <TrendingUp className="w-5 h-5" />
                      ) : (
                        <ShoppingCart className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-900 text-sm truncate">
                        {transaction.description}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>{typeof transaction.category === 'string' ? transaction.category : transaction.category?.name || 'Uncategorized'}</span>
                        <span>•</span>
                        <span>{formatDate(transaction.transaction_date)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold text-sm ${
                        transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </div>
                      <div className="text-xs text-gray-500 capitalize">
                        {transaction.type}
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="text-center text-gray-500 py-8">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-600">No recent transactions</p>
                    <button 
                      onClick={() => setIsTransactionModalOpen(true)}
                      className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      Add your first transaction
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Grid: Budgets and Goals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Budget Overview */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Budget Overview</h2>
                  <p className="text-gray-500 text-sm">Track your spending against budgets</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 text-sm text-blue-600 font-medium hover:bg-blue-50 rounded-lg">
                    Manage
                  </button>
                </div>
              </div>
              
              {budgetsLoading ? (
                <div className="py-8 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-gray-400" />
                  <p className="text-gray-500 text-sm">Loading budgets...</p>
                </div>
              ) : activeBudgets.length > 0 ? (
                <div className="space-y-6">
                  {activeBudgets.map((budget) => (
                    <div key={budget.id} className="group">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">{budget.name}</span>
                          {budget.isOver && (
                            <span className="text-xs font-bold text-red-600 px-2 py-0.5 bg-red-50 rounded-full">
                              Over Budget
                            </span>
                          )}
                        </div>
                        <span className="text-sm text-gray-600">
                          {formatCurrency(budget.spent)} / {formatCurrency(budget.total)}
                        </span>
                      </div>
                      <div className="mb-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`${budget.color} h-2 rounded-full transition-all group-hover:opacity-90`}
                            style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">{Math.round(budget.percentage)}% used</span>
                        <span className={`font-medium ${
                          budget.remaining > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {budget.remaining > 0 ? `${formatCurrency(budget.remaining)} remaining` : 'Over budget'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <PieChart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-gray-600">No budgets created yet</p>
                  <button className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium">
                    Create your first budget
                  </button>
                </div>
              )}
            </div>

            {/* Financial Goals */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Financial Goals</h2>
                  <p className="text-gray-500 text-sm">Track your savings progress</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 text-sm text-blue-600 font-medium hover:bg-blue-50 rounded-lg">
                    View All
                  </button>
                </div>
              </div>
              
              {goalsLoading ? (
                <div className="py-8 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-gray-400" />
                  <p className="text-gray-500 text-sm">Loading goals...</p>
                </div>
              ) : activeGoals.length > 0 ? (
                <div className="space-y-6">
                  {activeGoals.map((goal) => (
                    <div 
                      key={goal.id} 
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 group hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4 text-blue-600" />
                          <span className="font-semibold text-gray-900">{goal.name}</span>
                        </div>
                        <span className="text-sm font-bold text-blue-600 bg-white px-2 py-1 rounded-full">
                          {goal.percentage}%
                        </span>
                      </div>
                      <div className="mb-3">
                        <div className="w-full bg-white rounded-full h-2">
                          <div
                            className={`${goal.color} h-2 rounded-full transition-all group-hover:opacity-90`}
                            style={{ width: `${Math.min(goal.percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <div className="space-y-1">
                          <div className="text-gray-600 font-medium">
                            Saved: {formatCurrency(goal.saved)}
                          </div>
                          <div className="text-gray-500">
                            Goal: {formatCurrency(goal.goal)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-gray-500 text-xs">
                            {goal.deadline && `Target: ${formatDate(goal.deadline)}`}
                          </div>
                          <div className="font-medium text-blue-600">
                            {formatCurrency(goal.goal - goal.saved)} to go
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Target className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-gray-600">No financial goals set</p>
                  <button className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium">
                    Set your first goal
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="mt-8">
            <QuickActionsPanel
              onTransactionAdd={() => setIsTransactionModalOpen(true)}
              onRefresh={refreshDashboard}
              accounts={accounts}
              categories={categories}
              user={user}
              groups={[]} // TODO: Add groups when available
              currentUserId={user?.user_id}
            />
          </div>
        </div>
      </div>

      {/* Transaction Modal */}
      {user && (
        <TransactionModal
          isOpen={isTransactionModalOpen}
          onClose={() => setIsTransactionModalOpen(false)}
          onSubmit={handleTransactionSubmit}
          accounts={accounts}
          categories={categories.filter(c => c.type === 'expense' || c.type === 'income')}
          user={user}
        />
      )}
    </div>
  );
};

export default Home;