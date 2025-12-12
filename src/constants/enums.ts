// Enum constants for reuse across components

export interface EnumOption {
  value: string;
  label: string;
  disabled?: boolean;
}

// User roles
export const USER_ROLE_OPTIONS: EnumOption[] = [
  { value: 'USER', label: 'User' },
  { value: 'SYSTEM_ADMIN', label: 'System Administrator' }
];

// User role enum for type safety (using const object for erasableSyntaxOnly compatibility)
export const UserRole = {
  USER: 'USER',
  SYSTEM_ADMIN: 'SYSTEM_ADMIN'
} as const;

export type UserRoleType = typeof UserRole[keyof typeof UserRole];

// Account types
export const ACCOUNT_TYPE_OPTIONS: EnumOption[] = [
  { value: 'bank', label: 'Bank Account' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'cash', label: 'Cash' },
  { value: 'investment', label: 'Investment' },
  { value: 'other', label: 'Other' }
];

// Category types
export const CATEGORY_TYPE_OPTIONS: EnumOption[] = [
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' }
];

// Budget periods
export const BUDGET_PERIOD_OPTIONS: EnumOption[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' }
];

// Group types
export const GROUP_TYPE_OPTIONS: EnumOption[] = [
  { value: 'couples', label: 'Couples' },
  { value: 'family', label: 'Family' },
  { value: 'friends', label: 'Friends' },
  { value: 'roommates', label: 'Roommates' },
  { value: 'organizations', label: 'Organizations' },
  { value: 'others', label: 'Others' }
];

// Group roles
export const GROUP_ROLE_OPTIONS: EnumOption[] = [
  { value: 'admin', label: 'Administrator' },
  { value: 'member', label: 'Member' }
];

// Transaction types
export const TRANSACTION_TYPE_OPTIONS: EnumOption[] = [
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' },
  { value: 'transfer', label: 'Transfer' }
];

// Expense split methods
export const SPLIT_METHOD_OPTIONS: EnumOption[] = [
  { value: 'equal', label: 'Split Equally' },
  { value: 'percentage', label: 'By Percentage' },
  { value: 'exact_amounts', label: 'Exact Amounts' },
  { value: 'shares', label: 'By Shares' }
];

// Priority levels
export const PRIORITY_OPTIONS: EnumOption[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
];

// Financial goal types
export const FINANCIAL_GOAL_TYPE_OPTIONS: EnumOption[] = [
  { value: 'emergency_fund', label: 'Emergency Fund' },
  { value: 'vacation', label: 'Vacation' },
  { value: 'purchase', label: 'Purchase' },
  { value: 'debt_payoff', label: 'Debt Payoff' },
  { value: 'retirement', label: 'Retirement' },
  { value: 'other', label: 'Other' }
];

// Recurring transaction frequencies
export const FREQUENCY_OPTIONS: EnumOption[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' }
];