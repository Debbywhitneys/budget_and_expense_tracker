import React, { useState, useCallback, useMemo } from 'react';
import {
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  Target,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import {
  useGetCashFlowAnalysisQuery,
  useGetDashboardSummaryQuery,
  useGetIncomeExpenseTrendsQuery,
  useGetNetWorthQuery,
  useGetSpendingByCategoryQuery,
  useGetRecentTransactionsQuery,
} from '../../features/Analytics/AnalyticsApi';

// Recharts imports
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Cell,
  Pie,
  AreaChart,
  Area,
  LineChart,
  Line,
  Legend
} from 'recharts';

// Types
interface AnalyticsFilters {
  period?: 'week' | 'month' | 'quarter' | 'year';
  start_date?: string;
  end_date?: string;
}

// Enhanced color scheme with gradients
const CHART_COLORS = {
  // Primary gradient (Indigo)
  primary: {
    start: '#6366f1',
    end: '#8b5cf6',
    light: '#c7d2fe'
  },
  // Success gradient (Emerald)
  success: {
    start: '#10b981',
    end: '#34d399',
    light: '#a7f3d0'
  },
  // Danger gradient (Red)
  danger: {
    start: '#ef4444',
    end: '#f87171',
    light: '#fecaca'
  },
  // Warning gradient (Amber)
  warning: {
    start: '#f59e0b',
    end: '#fbbf24',
    light: '#fde68a'
  },
  // Info gradient (Blue)
  info: {
    start: '#3b82f6',
    end: '#60a5fa',
    light: '#bfdbfe'
  },
  // Extended palette for categories
  palette: [
    '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316',
    '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4',
    '#0ea5e9', '#3b82f6', '#64748b', '#94a3b8', '#cbd5e1'
  ]
};

// Create gradient definitions for charts

// Custom Styled Components
const StatCard: React.FC<{
  title: string;
  value: string | number;
  change: string;
  icon: React.ReactNode;
  trend: 'up' | 'down' | 'neutral';
  color: string;
  loading?: boolean;
}> = ({ title, value, change, icon, trend, color, loading }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 border border-gray-200 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-24 mb-4"></div>
        <div className="h-8 bg-gray-200 rounded w-32 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-20"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-gray-600">{title}</span>
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
          {icon}
        </div>
      </div>
      <div className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
        {typeof value === 'number' ? `$${value.toLocaleString()}` : value}
      </div>
      <div className="flex items-center gap-2">
        {trend === 'up' && <ArrowUpRight className="w-4 h-4 text-green-600" />}
        {trend === 'down' && <ArrowDownRight className="w-4 h-4 text-red-600" />}
        <span className={`text-sm font-medium ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'}`}>
          {change}
        </span>
      </div>
    </div>
  );
};

// Enhanced Custom Tooltip with better styling
const EnhancedTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ dataKey: string; value: number; color: string; name: string }>;
  label?: string;
  valueFormatter?: (value: number) => string;
  isCurrency?: boolean;
}> = ({ active, payload, label, valueFormatter, isCurrency = true }) => {
  if (!active || !payload || !payload.length) return null;

  const formatValue = (value: number) => {
    if (valueFormatter) return valueFormatter(value);
    return isCurrency ? `$${value.toLocaleString()}` : value.toString();
  };

  return (
    <div className="bg-white p-4 border border-gray-200 rounded-xl shadow-2xl backdrop-blur-sm bg-white/90">
      <p className="font-bold text-gray-900 mb-3 pb-2 border-b">{label}</p>
      <div className="space-y-2">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-sm font-medium text-gray-700">
                {entry.name || entry.dataKey}
              </span>
            </div>
            <span className="text-sm font-bold text-gray-900">
              {formatValue(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Donut Chart Component with Interactive Legend
const DonutChart: React.FC<{
  data: Array<{ name: string; value: number; color?: string }>;
  title: string;
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
}> = ({ data, title, height = 300, innerRadius = 60, outerRadius = 100 }) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const onPieEnter = useCallback((_: unknown, index: number) => {
    setActiveIndex(index);
  }, []);

  const onPieLeave = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const total = data.reduce((sum, item) => sum + item.value, 0);

  const renderCustomizedLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, percent } = props;
    if (percent < 0.05) return null; // Hide labels for small slices
    
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        className="text-xs font-bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="relative">
      <div className="absolute inset-0 flex items-center justify-center z-10">
        <div className="text-center">
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            ${total.toLocaleString()}
          </p>
          <p className="text-xs text-gray-400 mt-1">Total</p>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={height}>
        <RechartsPieChart>
          <defs>
            {data.map((entry, index) => (
              <linearGradient 
                key={index} 
                id={`gradient-${index}`} 
                x1="0" 
                y1="0" 
                x2="0" 
                y2="1"
              >
                <stop offset="5%" stopColor={entry.color || CHART_COLORS.palette[index % CHART_COLORS.palette.length]} stopOpacity={0.9}/>
                <stop offset="95%" stopColor={entry.color || CHART_COLORS.palette[index % CHART_COLORS.palette.length]} stopOpacity={0.4}/>
              </linearGradient>
            ))}
          </defs>
          
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={2}
            dataKey="value"
            onMouseEnter={onPieEnter}
            onMouseLeave={onPieLeave}
            labelLine={false}
            label={renderCustomizedLabel}
            activeShape={(props: any) => {
              const { cx, cy, outerRadius, startAngle, endAngle } = props;
              return (
                <g>
                  <path
                    d={`
                      M ${cx},${cy}
                      L ${cx + outerRadius * Math.cos(-startAngle * (Math.PI / 180))},
                        ${cy + outerRadius * Math.sin(-startAngle * (Math.PI / 180))}
                      A ${outerRadius + 8},${outerRadius + 8} 0 0,1 
                        ${cx + (outerRadius + 8) * Math.cos(-endAngle * (Math.PI / 180))},
                        ${cy + (outerRadius + 8) * Math.sin(-endAngle * (Math.PI / 180))}
                      L ${cx},${cy}
                    `}
                    fill={props.fill}
                    fillOpacity={0.9}
                  />
                </g>
              );
            }}
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={`url(#gradient-${index})`}
                stroke="#fff"
                strokeWidth={2}
              />
            ))}
          </Pie>
          
          <Tooltip 
            content={<EnhancedTooltip />}
            cursor={{ fill: 'transparent' }}
          />
        </RechartsPieChart>
      </ResponsiveContainer>
      
      {/* Legend */}
      <div className="flex flex-wrap gap-3 justify-center mt-4">
        {data.map((entry, index) => (
          <div 
            key={index}
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded"
            onMouseEnter={() => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color || CHART_COLORS.palette[index] }}
            />
            <span className="text-sm text-gray-600">{entry.name}</span>
            <span className="text-sm font-medium text-gray-900">
              ${entry.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Enhanced Bar Chart with Gradient
const GradientBarChart: React.FC<{
  data: Array<Record<string, unknown>>;
  xKey: string;
  bars: Array<{ key: string; name: string; color: string }>;
  height?: number;
  stacked?: boolean;
}> = ({ data, xKey, bars, height = 300, stacked = false }) => {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} barSize={30}>
        <defs>
          {bars.map((bar, index) => (
            <linearGradient key={index} id={`barGradient-${bar.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={bar.color} stopOpacity={0.8}/>
              <stop offset="95%" stopColor={bar.color} stopOpacity={0.2}/>
            </linearGradient>
          ))}
        </defs>
        
        <CartesianGrid 
          strokeDasharray="3 3" 
          stroke="#f1f5f9" 
          vertical={false}
        />
        
        <XAxis 
          dataKey={xKey}
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#64748b', fontSize: 12 }}
        />
        
        <YAxis 
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#64748b', fontSize: 12 }}
          tickFormatter={(value) => `$${value.toLocaleString()}`}
        />
        
        <Tooltip content={<EnhancedTooltip />} cursor={{ fill: 'transparent' }} />
        
        <Legend 
          verticalAlign="top"
          height={36}
          iconType="circle"
          iconSize={10}
        />
        
        {bars.map((bar) => (
          <Bar
            key={bar.key}
            dataKey={bar.key}
            name={bar.name}
            fill={`url(#barGradient-${bar.key})`}
            radius={[6, 6, 0, 0]}
            stackId={stacked ? "stack" : undefined}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
};

// Sparkline Chart for mini trends
const SparklineChart: React.FC<{
  data: number[];
  color?: string;
  height?: number;
}> = ({ data, color = CHART_COLORS.primary.start, height = 40 }) => {
  const chartData = data.map((value, index) => ({ value, index }));
  
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id="sparklineGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.8}/>
            <stop offset="95%" stopColor={color} stopOpacity={0.1}/>
          </linearGradient>
        </defs>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
          isAnimationActive={true}
          animationDuration={1500}
        />
        <Area
          type="monotone"
          dataKey="value"
          fill="url(#sparklineGradient)"
          strokeWidth={0}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

// Main Analytics Component
const Analytics: React.FC = () => {
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const [filters, setFilters] = useState<AnalyticsFilters>({
    period: 'month'
  });
  const [chartType, setChartType] = useState<'bar' | 'area' | 'line'>('bar');

  const isUserAuthenticated = currentUser?.user_id && currentUser.user_id > 0;

  // API Queries
  const {
    isLoading: isListLoading
  } = useGetRecentTransactionsQuery({
    userId: currentUser?.user_id || 0,
    limit: 10
  }, {
    skip: !isUserAuthenticated
  });

  const { 
    data: dashboardSummary, 
    isLoading: isSummaryLoading 
  } = useGetDashboardSummaryQuery(currentUser?.user_id || 0, {
    skip: !isUserAuthenticated
  });

  const { 
    data: cashFlowData 
  } = useGetCashFlowAnalysisQuery({
    userId: currentUser?.user_id || 0,
    startDate: filters.start_date || '',
    endDate: filters.end_date || ''
  }, {
    skip: !isUserAuthenticated
  });

  const { 
    data: trendsData 
  } = useGetIncomeExpenseTrendsQuery({
    userId: currentUser?.user_id || 0,
    startDate: filters.start_date,
    endDate: filters.end_date
  }, {
    skip: !isUserAuthenticated
  });

  const { 
    data: categoryData 
  } = useGetSpendingByCategoryQuery({
    userId: currentUser?.user_id || 0,
    startDate: filters.start_date,
    endDate: filters.end_date
  }, {
    skip: !isUserAuthenticated
  });

  const { 
    data: netWorthData 
  } = useGetNetWorthQuery(currentUser?.user_id || 0, {
    skip: !isUserAuthenticated
  });

  const isLoading = isListLoading || isSummaryLoading;

  // Transform data for charts
  const getTrendsChartData = useMemo(() => {
    if (!trendsData || !Array.isArray(trendsData)) return [];
    return trendsData.slice(-30).map(item => ({
      date: new Date(item.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      Income: item.income || 0,
      Expenses: item.expense || 0,
      Net: item.net || 0
    }));
  }, [trendsData]);

  const getCategoryDonutData = useMemo(() => {
    if (!categoryData || !Array.isArray(categoryData)) return [];
    return categoryData
      .sort((a, b) => (b.amount || 0) - (a.amount || 0))
      .slice(0, 8)
      .map((item, index) => ({
        name: item.category || 'Other',
        value: item.amount || 0,
        color: CHART_COLORS.palette[index % CHART_COLORS.palette.length]
      }));
  }, [categoryData]);

  const getCashFlowChartData = useMemo(() => {
    if (!cashFlowData || !Array.isArray(cashFlowData)) return [];
    return cashFlowData.slice(-20).map(item => ({
      date: new Date(item.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      Inflow: item.cash_in || 0,
      Outflow: item.cash_out || 0,
      Net: item.net_flow || 0
    }));
  }, [cashFlowData]);

  // Mock data for sparklines (replace with real data)
  const sparklineData = {
    income: [1200, 1900, 1500, 1800, 2100, 2200, 2400],
    expenses: [800, 1100, 950, 1200, 1300, 1400, 1500],
    savings: [400, 800, 550, 600, 800, 800, 900]
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50 p-4 md:p-8">
      {/* Header with Gradient */}
      <div className="mb-8 p-6 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">Financial Analytics</h1>
            <p className="text-indigo-100 mt-1">Track your financial health with beautiful insights</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-lg overflow-hidden">
              {['week', 'month', 'quarter', 'year'].map((period) => (
                <button 
                  key={period}
                  onClick={() => setFilters(prev => ({ ...prev, period: period as 'week' | 'month' | 'quarter' | 'year' }))}
                  className={`px-4 py-2 text-sm font-medium transition capitalize ${
                    filters.period === period 
                      ? 'bg-white text-indigo-600' 
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
            
            <button className="flex items-center gap-2 px-4 py-2 bg-white text-indigo-600 rounded-lg hover:bg-indigo-50 font-medium transition">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Income"
          value={(dashboardSummary?.current_month?.income || 0).toLocaleString()}
          change="+12.5% from last month"
          icon={<TrendingUp className="w-6 h-6 text-white" />}
          trend="up"
          color="bg-gradient-to-br from-green-500 to-emerald-500"
          loading={isLoading}
        />
        
        <StatCard
          title="Total Expenses"
          value={(dashboardSummary?.current_month?.expense || 0).toLocaleString()}
          change="+8.2% from last month"
          icon={<TrendingDown className="w-6 h-6 text-white" />}
          trend="down"
          color="bg-gradient-to-br from-red-500 to-pink-500"
          loading={isLoading}
        />
        
        <StatCard
          title="Net Savings"
          value={(dashboardSummary?.current_month?.net || 0).toLocaleString()}
          change="+4.3% from last month"
          icon={<DollarSign className="w-6 h-6 text-white" />}
          trend="up"
          color="bg-gradient-to-br from-blue-500 to-cyan-500"
          loading={isLoading}
        />
        
        <StatCard
          title="Savings Rate"
          value={`${dashboardSummary?.current_month?.savings_rate || 0}%`}
          change="+2.1% from last month"
          icon={<Target className="w-6 h-6 text-white" />}
          trend="up"
          color="bg-gradient-to-br from-purple-500 to-indigo-500"
          loading={isLoading}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Income vs Expenses Trend */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Income vs Expenses</h2>
              <p className="text-gray-500 text-sm">Daily trend for the last 30 days</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm text-gray-600">Income</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-sm text-gray-600">Expenses</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="h-80">
            <GradientBarChart
              data={getTrendsChartData}
              xKey="date"
              bars={[
                { key: 'Income', name: 'Income', color: CHART_COLORS.success.start },
                { key: 'Expenses', name: 'Expenses', color: CHART_COLORS.danger.start }
              ]}
            />
          </div>
        </div>

        {/* Net Worth Donut */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Net Worth</h2>
              <p className="text-gray-500 text-sm">Assets vs Liabilities</p>
            </div>
            <DollarSign className="w-6 h-6 text-indigo-600" />
          </div>
          
          <div className="h-64">
            <DonutChart
              data={[
                { name: 'Cash', value: 25000, color: CHART_COLORS.success.start },
                { name: 'Investments', value: 45000, color: CHART_COLORS.primary.start },
                { name: 'Real Estate', value: 180000, color: CHART_COLORS.warning.start },
                { name: 'Debt', value: 35000, color: CHART_COLORS.danger.start },
              ]}
              title="Net Worth"
              height={250}
            />
          </div>
          
          <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Total Net Worth</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${(netWorthData?.net_worth || 225000).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Monthly Change</p>
                <p className="text-lg font-bold text-green-600">+$2,450</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Spending Donut */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Spending by Category</h2>
              <p className="text-gray-500 text-sm">Where your money goes</p>
            </div>
            <div className="flex items-center gap-3">
              <PieChart className="w-6 h-6 text-indigo-600" />
              <span className="text-sm text-gray-500">
                {getCategoryDonutData.length} categories
              </span>
            </div>
          </div>

          <div className="h-96">
            <DonutChart
              data={getCategoryDonutData}
              title="Total Spending"
              height={350}
              innerRadius={70}
              outerRadius={120}
            />
          </div>
        </div>

        {/* Cash Flow Trend */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Cash Flow Trend</h2>
              <p className="text-gray-500 text-sm">Income vs Expenses over time</p>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setChartType('bar')}
                className={`px-3 py-1 text-sm rounded-lg ${chartType === 'bar' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500'}`}
              >
                Bar
              </button>
              <button 
                onClick={() => setChartType('area')}
                className={`px-3 py-1 text-sm rounded-lg ${chartType === 'area' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500'}`}
              >
                Area
              </button>
              <button 
                onClick={() => setChartType('line')}
                className={`px-3 py-1 text-sm rounded-lg ${chartType === 'line' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500'}`}
              >
                Line
              </button>
            </div>
          </div>

          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'area' ? (
                <AreaChart data={getCashFlowChartData}>
                  <defs>
                    <linearGradient id="inflowGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS.success.start} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={CHART_COLORS.success.start} stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="outflowGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS.danger.start} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={CHART_COLORS.danger.start} stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                  />
                  <Tooltip content={<EnhancedTooltip />} />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="Inflow" 
                    stroke={CHART_COLORS.success.start}
                    fill="url(#inflowGradient)"
                    strokeWidth={2}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="Outflow" 
                    stroke={CHART_COLORS.danger.start}
                    fill="url(#outflowGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              ) : chartType === 'line' ? (
                <LineChart data={getCashFlowChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                  />
                  <Tooltip content={<EnhancedTooltip />} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="Inflow" 
                    stroke={CHART_COLORS.success.start}
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Outflow" 
                    stroke={CHART_COLORS.danger.start}
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              ) : (
                <BarChart data={getCashFlowChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                  />
                  <Tooltip content={<EnhancedTooltip />} />
                  <Legend />
                  <Bar 
                    dataKey="Inflow" 
                    fill={CHART_COLORS.success.start}
                    radius={[6, 6, 0, 0]}
                    barSize={30}
                  />
                  <Bar 
                    dataKey="Outflow" 
                    fill={CHART_COLORS.danger.start}
                    radius={[6, 6, 0, 0]}
                    barSize={30}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Mini Stats Row */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Income Trend</h3>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div className="h-20">
            <SparklineChart data={sparklineData.income} color={CHART_COLORS.success.start} />
          </div>
          <div className="mt-4 flex justify-between items-center">
            <span className="text-sm text-gray-500">Last 7 days</span>
            <span className="text-sm font-bold text-green-600">+18.2%</span>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Expenses Trend</h3>
            <TrendingDown className="w-5 h-5 text-red-600" />
          </div>
          <div className="h-20">
            <SparklineChart data={sparklineData.expenses} color={CHART_COLORS.danger.start} />
          </div>
          <div className="mt-4 flex justify-between items-center">
            <span className="text-sm text-gray-500">Last 7 days</span>
            <span className="text-sm font-bold text-red-600">+12.5%</span>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Savings Trend</h3>
            <Target className="w-5 h-5 text-blue-600" />
          </div>
          <div className="h-20">
            <SparklineChart data={sparklineData.savings} color={CHART_COLORS.primary.start} />
          </div>
          <div className="mt-4 flex justify-between items-center">
            <span className="text-sm text-gray-500">Last 7 days</span>
            <span className="text-sm font-bold text-blue-600">+22.5%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;