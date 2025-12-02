
import { TrendingUp, TrendingDown, Target } from 'lucide-react';

interface BudgetCardProps {
  id: string;
  name: string;
  category: string;
  budgeted: number;
  spent: number;
  period: string;
  color: string;
}

export default function BudgetCard({ 
  name, 
  category, 
  budgeted, 
  spent, 
  period, 
  color 
}: BudgetCardProps) {
  const percentage = Math.min((spent / budgeted) * 100, 100);
  const remaining = budgeted - spent;
  const isOverBudget = spent > budgeted;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="border border-gray-200 dark:border-slate-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          <div className={`p-2 rounded-lg mr-3 ${color}`}>
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
              {name}
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {category}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            {period}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Budget Period
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">Spent</span>
          <span className={`font-medium ${isOverBudget ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
            {formatCurrency(spent)} / {formatCurrency(budgeted)}
          </span>
        </div>
        
        <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              isOverBudget 
                ? 'bg-red-500' 
                : percentage > 80 
                  ? 'bg-yellow-500' 
                  : 'bg-green-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-xs">
          <span className="text-gray-600 dark:text-gray-400">
            {percentage.toFixed(0)}% used
          </span>
          <div className="flex items-center">
            {isOverBudget ? (
              <>
                <TrendingUp className="w-3 h-3 text-red-500 mr-1" />
                <span className="text-red-600 dark:text-red-400 font-medium">
                  Over by {formatCurrency(Math.abs(remaining))}
                </span>
              </>
            ) : (
              <>
                <TrendingDown className="w-3 h-3 text-green-500 mr-1" />
                <span className="text-green-600 dark:text-green-400 font-medium">
                  {formatCurrency(remaining)} left
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}