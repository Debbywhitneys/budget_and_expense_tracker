import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, Edit2, Trash2, Copy, Eye, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

interface TransactionActionsMenuProps {
  transaction: any;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onViewDetails?: () => void;
}

const TransactionActionsMenu: React.FC<TransactionActionsMenuProps> = ({
  transaction,
  onEdit,
  onDelete,
  onDuplicate,
  onViewDetails
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const menuItems = [
    ...(onViewDetails ? [{
      icon: Eye,
      label: 'View Details',
      onClick: onViewDetails,
      color: 'text-gray-700'
    }] : []),
    {
      icon: Edit2,
      label: 'Edit',
      onClick: onEdit,
      color: 'text-blue-600'
    },
    {
      icon: Copy,
      label: 'Duplicate',
      onClick: onDuplicate,
      color: 'text-purple-600'
    },
    {
      icon: transaction.type === 'income' ? TrendingUp : TrendingDown,
      label: transaction.type === 'income' ? 'Mark as Expense' : 'Mark as Income',
      onClick: () => console.log('Change type'),
      color: transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
    },
    {
      icon: RefreshCw,
      label: transaction.recurring ? 'Edit Recurring' : 'Make Recurring',
      onClick: () => console.log('Recurring settings'),
      color: 'text-yellow-600'
    },
    {
      icon: Trash2,
      label: 'Delete',
      onClick: onDelete,
      color: 'text-red-600',
      destructive: true
    }
  ];

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        aria-label="Transaction actions"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <MoreVertical className="w-4 h-4 text-gray-500" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-gray-200 shadow-lg z-50 py-1">
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="font-medium text-gray-900 truncate text-sm">
              {transaction.description}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {new Date(transaction.date).toLocaleDateString()} • 
              <span className={`ml-1 font-medium ${
                transaction.type === 'income' ? 'text-green-600' :
                transaction.type === 'expense' ? 'text-red-600' : 'text-blue-600'
              }`}>
                {transaction.type === 'income' ? '+' : '-'}${transaction.amount}
              </span>
            </div>
          </div>
          
          <div className="py-1">
            {menuItems.map((item, index) => (
              <button
                key={index}
                onClick={() => {
                  item.onClick();
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50 transition-colors ${
                  item.destructive ? 'hover:bg-red-50' : ''
                }`}
                role="menuitem"
              >
                <item.icon className={`w-4 h-4 ${item.color}`} />
                <span className={item.destructive ? 'text-red-700 font-medium' : 'text-gray-700'}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionActionsMenu;