import React, { useState, useRef, useEffect } from 'react';
import { 
  MoreVertical, 
  Eye, 
  Edit2, 
  Archive, 
  Trash2, 
  Star,
  Download,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface AccountActionsMenuProps {
  account: any;
  onEdit: () => void;
  onArchive: (archive: boolean) => void;
  onDelete: () => void;
  onViewDetails: () => void;
  onSetDefault?: () => void;
  onExport?: () => void;
}

const AccountActionsMenu: React.FC<AccountActionsMenuProps> = ({
  account,
  onEdit,
  onArchive,
  onDelete,
  onViewDetails,
  onSetDefault,
  onExport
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
    {
      icon: Eye,
      label: 'View Details',
      onClick: onViewDetails,
      color: 'text-gray-700'
    },
    {
      icon: Edit2,
      label: 'Edit Account',
      onClick: onEdit,
      color: 'text-blue-600'
    },
    ...(onSetDefault ? [{
      icon: Star,
      label: account.is_default ? 'Remove as Default' : 'Set as Default',
      onClick: onSetDefault,
      color: 'text-yellow-600'
    }] : []),
    ...(onExport ? [{
      icon: Download,
      label: 'Export Statement',
      onClick: onExport,
      color: 'text-green-600'
    }] : []),
    {
      icon: account.is_archived ? CheckCircle : Archive,
      label: account.is_archived ? 'Unarchive Account' : 'Archive Account',
      onClick: () => onArchive(!account.is_archived),
      color: account.is_archived ? 'text-green-600' : 'text-gray-600'
    },
    {
      icon: Trash2,
      label: 'Delete Account',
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
        aria-label="Account actions"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <MoreVertical className="w-4 h-4 text-gray-500" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-gray-200 shadow-lg z-50 py-1">
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="font-medium text-gray-900 truncate">{account.name}</div>
            <div className="text-sm text-gray-500">
              Balance: ${account.balance?.toFixed(2) || '0.00'}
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

          {account.is_archived && (
            <div className="px-4 py-3 bg-yellow-50 border-t border-yellow-100">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-yellow-700">
                  Archived accounts are hidden from most views but can be restored.
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AccountActionsMenu;