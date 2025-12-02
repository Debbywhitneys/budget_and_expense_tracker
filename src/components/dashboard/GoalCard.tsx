import { Target, Calendar, DollarSign } from 'lucide-react';

interface GoalCardProps {
  id: string;
  name: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: string;
  color: string;
}

export default function GoalCard({ 
  name, 
  targetAmount, 
  currentAmount, 
  targetDate, 
  category,
  color 
}: GoalCardProps) {
  const percentage = Math.min((currentAmount / targetAmount) * 100, 100);
  const remaining = targetAmount - currentAmount;
  const monthsLeft = Math.ceil((new Date(targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 30));

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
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
          <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
            <Calendar className="w-3 h-3 mr-1" />
            {formatDate(targetDate)}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Progress</span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {percentage.toFixed(1)}%
          </span>
        </div>

        <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
          <div
            className="h-2 bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-xs">
          <div className="flex items-center text-gray-600 dark:text-gray-400">
            <DollarSign className="w-3 h-3 mr-1" />
            {formatCurrency(currentAmount)} / {formatCurrency(targetAmount)}
          </div>
          <span className="text-gray-600 dark:text-gray-400">
            {monthsLeft} months left
          </span>
        </div>

        {remaining > 0 && (
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
            <p className="text-xs text-blue-700 dark:text-blue-300">
              <span className="font-medium">Need {formatCurrency(remaining)} more</span> to reach your goal
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              Save {formatCurrency(remaining / Math.max(monthsLeft, 1))} per month
            </p>
          </div>
        )}

        {percentage >= 100 && (
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
            <p className="text-xs text-green-700 dark:text-green-300 font-medium">
              🎉 Goal achieved! Great job!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}