import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  CreditCard 
} from 'lucide-react';

export default function DashboardHome() {
  // Mock data directly in component for now
  const stats = [
    {
      id: '1',
      title: 'Total Balance',
      value: '$45,231.89',
      change: '+$1,234.50',
      changeType: 'increase' as const,
      icon: DollarSign,
      color: 'bg-blue-500'
    },
    {
      id: '2',
      title: 'Monthly Income',
      value: '$12,234.50',
      change: '+$456.00',
      changeType: 'increase' as const,
      icon: TrendingUp,
      color: 'bg-green-500'
    },
    {
      id: '3',
      title: 'Monthly Expenses',
      value: '$8,654.32',
      change: '+$123.45',
      changeType: 'increase' as const,
      icon: TrendingDown,
      color: 'bg-red-500'
    },
    {
      id: '4',
      title: 'Savings Rate',
      value: '29.2%',
      change: '+2.1%',
      changeType: 'increase' as const,
      icon: CreditCard,
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <div className="mt-3 sm:mt-0">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Welcome back! Here's what's happening with your finances today.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              
              <div className="mt-4 flex items-center">
                <span className={`text-sm font-medium ${
                  stat.changeType === 'increase' 
                    ? 'text-green-600 dark:text-green-400' 
                    : 'text-red-600 dark:text-red-400'
                }`}>
                  {stat.change}
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">from last month</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Spending Overview
          </h3>
          <div className="h-80 flex items-center justify-center text-gray-500 dark:text-gray-400">
            <p>Chart Component - Coming Soon</p>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Income vs Expenses
          </h3>
          <div className="h-80 flex items-center justify-center text-gray-500 dark:text-gray-400">
            <p>Chart Component - Coming Soon</p>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="p-6 border-b border-gray-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Transactions
          </h3>
        </div>
        <div className="p-6">
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">Transaction table component - Coming Soon</p>
          </div>
        </div>
      </div>

      {/* Budgets and Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Budget Overview
          </h3>
          <div className="space-y-4">
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <p>Budget cards - Coming Soon</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Financial Goals
          </h3>
          <div className="space-y-4">
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <p>Goal cards - Coming Soon</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}