import React, { useState, useCallback } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  BarChart3,
  Activity,
  Download,
  RefreshCw,
  CheckCircle,
  FileText,
  AlertCircle
} from 'lucide-react';
import AdminGuard from '../../components/group-admin/AdminGuard';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import {
  useGetRecentTransactionsQuery,
  useGetDashboardSummaryQuery,
  useGetCashFlowAnalysisQuery,
  useGetIncomeExpenseTrendsQuery,
  useGetSpendingByCategoryQuery,
  useGetNetWorthQuery,
  useGetMonthlyComparisonQuery
} from '../../features/Analytics/AnalyticsApi';
import { useGetGroupExpenseStatsQuery } from '../../features/GroupExpenses/GroupExpensesApi';
import { formatCurrency } from '../../utils/formatters';

interface GroupAdminReportsProps {
  groupId?: number;
}

interface AnalyticsFilters {
  period: 'week' | 'month' | 'quarter' | 'year';
  startDate?: string;
  endDate?: string;
}

const ReportsContent: React.FC<GroupAdminReportsProps> = ({ groupId = 1 }) => {
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const [filters, setFilters] = useState<AnalyticsFilters>({
    period: 'month',
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  // User analytics (fallback)
  const userId = currentUser?.user_id || 0;
  
  const {
    data: analyticsList = [],
    isLoading: analyticsLoading,
    refetch: refetchAnalytics
  } = useGetRecentTransactionsQuery({ userId, limit: 100 }, { skip: !userId });

  const { 
    data: dashboardSummary, 
    isLoading: summaryLoading 
  } = useGetDashboardSummaryQuery(userId, { skip: !userId });

  const { data: cashFlowData } = useGetCashFlowAnalysisQuery({
    userId,
    startDate: filters.startDate!,
    endDate: filters.endDate!
  }, { skip: !userId || !filters.startDate || !filters.endDate });
  
  const { data: trendsData } = useGetIncomeExpenseTrendsQuery({
    userId,
    startDate: filters.startDate,
    endDate: filters.endDate,
    groupBy: filters.period === 'month' ? 'month' : 'day'
  }, { skip: !userId });
  
  const { data: categoryData } = useGetSpendingByCategoryQuery({
    userId,
    startDate: filters.startDate,
    endDate: filters.endDate
  }, { skip: !userId });
  const { data: netWorthData } = useGetNetWorthQuery(userId, { skip: !userId });
  const { data: monthlyComparison } = useGetMonthlyComparisonQuery({
    userId,
    year: new Date().getFullYear().toString()
  }, { skip: !userId });

  // Group-specific stats
  const { 
    data: groupExpenseStats, 
    isLoading: groupStatsLoading 
  } = useGetGroupExpenseStatsQuery(groupId);

  const isLoading = analyticsLoading || summaryLoading || groupStatsLoading;

  const handleRefresh = useCallback(() => {
    refetchAnalytics();
  }, [refetchAnalytics]);

  const handleExport = useCallback(() => {
    const exportData = {
      summary: dashboardSummary,
      cashFlow: cashFlowData,
      trends: trendsData,
      categories: categoryData,
      netWorth: netWorthData,
      monthlyComparison: monthlyComparison,
      groupStats: groupExpenseStats,
      exportDate: new Date().toISOString(),
      filters,
      groupId
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `group-${groupId}-report-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }, [dashboardSummary, cashFlowData, trendsData, categoryData, netWorthData, monthlyComparison, groupExpenseStats, filters, groupId]);

  const handleDateRangeChange = useCallback((period: AnalyticsFilters['period']) => {
    setFilters(prev => ({ ...prev, period }));
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
        <div className="mb-8">
          <div className="h-8 bg-gray-200 rounded w-64 mb-2 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-96 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 border border-gray-200 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-24 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-32 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-20"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (!currentUser) {
    return (
      <div className="flex-1 overflow-y-auto bg-gray-50 p-8 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-800 mb-2">Authentication Required</h3>
          <p className="text-red-700 mb-4">Please log in to view group reports.</p>
          <button 
            onClick={handleRefresh}
            className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
          >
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
        <div className="mb-8 flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Group Reports & Analytics</h1>
            <p className="text-gray-500 mt-1">Track group financial health and spending patterns</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Date Range Filter */}
            <div className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden">
              {(['week', 'month', 'quarter', 'year'] as const).map((period) => (
                <button 
                  key={period}
                  onClick={() => handleDateRangeChange(period)}
                  className={`px-3 py-2 text-sm font-medium transition capitalize ${
                    filters.period === period 
                      ? 'bg-indigo-600 text-white' 
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
            
            {/* Refresh Button */}
            <button 
              onClick={handleRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-white text-indigo-600 border border-indigo-600 rounded-lg hover:bg-indigo-50 font-medium transition"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            
            {/* Export Button */}
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* Group Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Group Expenses */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">Total Expenses</span>
              <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
            </div>
            <div className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              {formatCurrency(groupExpenseStats?.total_amount || analyticsList?.total_expenses || 0)}
            </div>
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <BarChart3 className="w-4 h-4" />
              <span>Group total spending</span>
            </div>
          </div>

          {/* This Month */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">This Month</span>
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <div className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              {formatCurrency(groupExpenseStats?.this_month_amount || 0)}
            </div>
            <div className="flex items-center gap-1 text-sm text-blue-600">
              <FileText className="w-4 h-4" />
              <span>{groupExpenseStats?.this_month_expenses || 0} transactions</span>
            </div>
          </div>

          {/* Pending Settlements */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">Pending Settlements</span>
              <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-amber-600" />
              </div>
            </div>
            <div className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              {groupExpenseStats?.pending_settlements || 0}
            </div>
            <div className="flex items-center gap-1 text-sm text-amber-600">
              <CheckCircle className="w-4 h-4" />
              <span>Awaiting settlement</span>
            </div>
          </div>

          {/* Average Expense */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">Average Expense</span>
              <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                <PieChart className="w-5 h-5 text-indigo-600" />
              </div>
            </div>
            <div className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              {formatCurrency(groupExpenseStats?.average_expense || 0)}
            </div>
            <div className="flex items-center gap-1 text-sm text-indigo-600">
              <TrendingUp className="w-4 h-4" />
              <span>Per transaction</span>
            </div>
          </div>
        </div>

        {/* Top Categories */}
        {groupExpenseStats?.top_categories && groupExpenseStats.top_categories.length > 0 && (
          <div className="bg-white rounded-xl p-6 border border-gray-200 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Top Spending Categories</h2>
            <div className="space-y-4">
              {groupExpenseStats.top_categories.map((category, index) => {
                const percentage = groupExpenseStats.total_amount > 0 
                  ? (category.amount / groupExpenseStats.total_amount) * 100 
                  : 0;
                return (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-8 text-center text-sm font-bold text-gray-400">#{index + 1}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-900">{category.category}</span>
                        <span className="text-sm text-gray-600">{formatCurrency(category.amount)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-indigo-500"
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        ></div>
                      </div>
                      <div className="flex items-center justify-between mt-1 text-xs text-gray-500">
                        <span>{category.count} transactions</span>
                        <span>{percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* User Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Net Worth */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Net Worth</h2>
              <DollarSign className="w-6 h-6 text-indigo-600" />
            </div>
            
            <div className="flex flex-col items-center justify-center py-8">
              {netWorthData?.current_net_worth ? (
                <>
                  <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                    {formatCurrency(netWorthData.current_net_worth)}
                  </div>
                  <p className="text-sm text-gray-600">Total Assets vs Liabilities</p>
                </>
              ) : (
                <>
                  <div className="text-4xl md:text-5xl font-bold text-gray-400 mb-4">--</div>
                  <p className="text-gray-500">Net worth data not available</p>
                </>
              )}
            </div>
          </div>

          {/* Cash Flow */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Cash Flow</h2>
              <Activity className="w-6 h-6 text-indigo-600" />
            </div>
            
            <div className="flex flex-col items-center justify-center py-8">
              {cashFlowData?.cash_flow !== undefined ? (
                <>
                  <div className={`text-4xl md:text-5xl font-bold mb-4 ${
                    cashFlowData.cash_flow >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {cashFlowData.cash_flow >= 0 ? '+' : ''}{formatCurrency(cashFlowData.cash_flow)}
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    {cashFlowData.cash_flow >= 0 ? (
                      <>
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-green-600">Positive cash flow</span>
                      </>
                    ) : (
                      <>
                        <TrendingDown className="w-4 h-4 text-red-600" />
                        <span className="text-red-600">Negative cash flow</span>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-4xl md:text-5xl font-bold text-gray-400 mb-4">--</div>
                  <p className="text-gray-500">Cash flow data not available</p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Savings Summary */}
        {analyticsList && (
          <div className="mt-6 bg-white rounded-xl p-6 border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Financial Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-green-50 rounded-xl">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {formatCurrency(analyticsList.total_income || 0)}
                </div>
                <p className="text-sm text-green-700">Total Income</p>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-xl">
                <div className="text-3xl font-bold text-red-600 mb-2">
                  {formatCurrency(analyticsList.total_expenses || 0)}
                </div>
                <p className="text-sm text-red-700">Total Expenses</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-xl">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {formatCurrency(analyticsList.net_savings || 0)}
                </div>
                <p className="text-sm text-blue-700">Net Savings</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
const GroupAdminReports: React.FC<GroupAdminReportsProps> = (props) => {
  // Get current user ID (you may need to adjust this based on your auth setup)
  const currentUserId = 1;

  return (
    <AdminGuard 
      groupId={props.groupId || 1} 
      userId={currentUserId}
      showLoading={true}
    >
      <ReportsContent {...props} />
    </AdminGuard>
  );
};

export default GroupAdminReports;
