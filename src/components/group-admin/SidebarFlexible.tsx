import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  PieChart,
  BarChart3,
  Settings,
  Users,
  Shield,
  ChevronLeft
} from 'lucide-react';
import type { Page } from '../../types/group-admin/group-admin';

// Types for flexible sidebar configuration
export interface NavItem {
  id: Page;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
  description?: string;
  color?: string;
}

export interface SidebarConfig {
  showLogo?: boolean;
  showUserProfile?: boolean;
  showBackButton?: boolean;
  showSectionHeaders?: boolean;
  collapsible?: boolean;
  collapsed?: boolean;
  variant?: 'default' | 'minimal' | 'detailed';
  theme?: 'light' | 'dark';
  className?: string;
}

interface SidebarFlexibleProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
  config?: SidebarConfig;
  customNavItems?: NavItem[];
  userInfo?: {
    name: string;
    role: string;
    avatar?: string;
  };
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  // General Navigation
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard className="w-5 h-5" />,
    description: 'Overview and analytics'
  },
  {
    id: 'accounts',
    label: 'Accounts',
    icon: <Wallet className="w-5 h-5" />,
    description: 'Manage group accounts'
  },
  {
    id: 'transactions',
    label: 'Transactions',
    icon: <ArrowLeftRight className="w-5 h-5" />,
    badge: '12',
    description: 'View all expenses'
  },
  {
    id: 'budgets',
    label: 'Budgets',
    icon: <PieChart className="w-5 h-5" />,
    description: 'Budget planning and tracking'
  },

  // Group Admin Section
  {
    id: 'members',
    label: 'Members',
    icon: <Users className="w-5 h-5" />,
    badge: '8',
    color: 'text-indigo-600',
    description: 'Manage group members'
  },
  {
    id: 'permissions',
    label: 'Permissions',
    icon: <Shield className="w-5 h-5" />,
    color: 'text-indigo-600',
    description: 'Role and access control'
  },

  // Additional Features
  {
    id: 'reports',
    label: 'Reports',
    icon: <BarChart3 className="w-5 h-5" />,
    description: 'Financial reports and insights'
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings className="w-5 h-5" />,
    description: 'Group configuration'
  }
];

const getVariantClass = (variant: 'default' | 'minimal' | 'detailed') => {
  switch (variant) {
    case 'minimal': return 'w-16';
    case 'detailed': return 'w-80';
    default: return 'w-64';
  }
};

const getThemeClass = (theme: 'light' | 'dark') => {
  return theme === 'dark' 
    ? 'bg-gray-900 border-gray-700 text-white' 
    : 'bg-white border-gray-200 text-gray-900';
};

const getNavItemClass = (isActive: boolean, disabled?: boolean, color?: string) => {
  if (disabled) return 'opacity-50 cursor-not-allowed';
  
  const baseClass = 'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium';
  
  if (isActive) {
    return `${baseClass} bg-gray-100 ${color || 'text-gray-900'}`;
  }
  
  return `${baseClass} text-gray-600 hover:bg-gray-50 ${color || 'text-gray-600'}`;
};

const SidebarFlexible: React.FC<SidebarFlexibleProps> = ({
  currentPage,
  onPageChange,
  config = {},
  customNavItems,
  userInfo
}) => {
  const {
    showLogo = true,
    showUserProfile = true,
    showBackButton = true,
    showSectionHeaders = true,
    variant = 'default',
    theme = 'light',
    className = ''
  } = config;

  const navItems = customNavItems || DEFAULT_NAV_ITEMS;
  
  // Group navigation items by sections
  const generalNav = navItems.filter(item => 
    ['dashboard', 'accounts', 'transactions', 'budgets'].includes(item.id)
  );
  
  const adminNav = navItems.filter(item => 
    ['members', 'permissions'].includes(item.id)
  );
  
  const otherNav = navItems.filter(item => 
    !['dashboard', 'accounts', 'transactions', 'budgets', 'members', 'permissions'].includes(item.id)
  );

  const sidebarClasses = `
    ${getVariantClass(variant)} ${getThemeClass(theme)} 
    border-r flex flex-col h-full ${className}
  `;

  const renderNavSection = (items: NavItem[], title?: string) => (
    <div className="space-y-1">
      {title && showSectionHeaders && (
        <div className="text-xs font-semibold text-gray-400 uppercase px-4 mb-2">
          {title}
        </div>
      )}
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => !item.disabled && onPageChange(item.id)}
          disabled={item.disabled}
          className={getNavItemClass(currentPage === item.id, item.disabled, item.color)}
          title={variant === 'minimal' ? item.label : undefined}
        >
          <div className="flex items-center gap-3 flex-1">
            {item.icon}
            {variant !== 'minimal' && (
              <>
                <span className="font-medium">{item.label}</span>
                {item.badge && (
                  <span className="ml-auto bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full">
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </div>
          {variant === 'detailed' && item.description && (
            <div className="text-xs text-gray-400 mt-1">
              {item.description}
            </div>
          )}
        </button>
      ))}
    </div>
  );

  return (
    <div className={sidebarClasses}>
      {/* Logo Section */}
      {showLogo && (
        <div className={`${variant === 'minimal' ? 'p-4' : 'p-6'} border-b border-gray-200 dark:border-gray-700`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            {variant !== 'minimal' && (
              <span className="text-xl font-bold">FinanceHub</span>
            )}
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-4">
          {renderNavSection(generalNav, showSectionHeaders ? 'General' : undefined)}
          
          {adminNav.length > 0 && (
            <div className="pt-4">
              {renderNavSection(adminNav, showSectionHeaders ? 'Group Admin' : undefined)}
            </div>
          )}
          
          {otherNav.length > 0 && (
            <div className="pt-4">
              {renderNavSection(otherNav, showSectionHeaders ? 'Tools' : undefined)}
            </div>
          )}
        </div>
      </nav>

      {/* Back to Groups */}
      {showBackButton && (
        <div className={`${variant === 'minimal' ? 'p-2' : 'p-4'} border-t border-gray-200 dark:border-gray-700`}>
          <button
            onClick={() => onPageChange('groups')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors ${
              variant === 'minimal' ? 'justify-center' : ''
            }`}
            title={variant === 'minimal' ? 'Back to Groups' : undefined}
          >
            <ChevronLeft className="w-5 h-5" />
            {variant !== 'minimal' && <span className="font-medium">Back to Groups</span>}
          </button>
        </div>
      )}

      {/* User Profile */}
      {showUserProfile && (
        <div className={`${variant === 'minimal' ? 'p-2' : 'p-4'} border-t border-gray-200 dark:border-gray-700`}>
          <div className={`flex items-center gap-3 ${variant === 'minimal' ? 'justify-center' : ''}`}>
            <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
              {userInfo?.avatar || (userInfo?.name?.[0] || 'SJ')}
            </div>
            {variant !== 'minimal' && (
              <div className="flex-1">
                <div className="font-medium text-gray-900 dark:text-white text-sm">
                  {userInfo?.name || 'Sarah Johnson'}
                </div>
                <div className="text-xs text-gray-500">
                  {userInfo?.role || 'Group Admin'}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SidebarFlexible;