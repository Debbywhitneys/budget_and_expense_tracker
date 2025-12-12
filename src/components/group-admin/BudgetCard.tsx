import React from 'react';
import type { Budget } from '../../types/group-admin/group-admin';

interface BudgetCardProps {
  budget: Budget;
}

const BudgetCard: React.FC<BudgetCardProps> = ({ budget }) => {
  // Handle legacy Budget type from group-admin types
  const spent = budget.spent || 0;
  const total = budget.total || 0;
  const percentage = total > 0 ? (spent / total) * 100 : 0;
  const remaining = total - spent;

  return (
    <div>
      <div className="flex justify-between mb-2">
        <span className="font-semibold text-gray-900">{budget.name}</span>
        <span className="text-sm text-gray-600">
          ${spent} / ${total}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
        <div
          className="bg-indigo-500 h-2 rounded-full transition-all"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <div className="flex justify-between text-xs">
        <span className="text-gray-500">{Math.round(percentage)}% used</span>
        <span className="text-green-600">${remaining} left</span>
      </div>
    </div>
  );
};

export default BudgetCard;