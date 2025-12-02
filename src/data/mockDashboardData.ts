import type { LucideIcon } from 'lucide-react';
import { DollarSign, TrendingUp, TrendingDown, CreditCard } from 'lucide-react';

// Stats Data Interface
interface StatData {
  id: string;
  title: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease';
  icon: LucideIcon;
  color: string;
}

// Transaction Interface
interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
}

// Budget Interface
interface Budget {
  id: string;
  name: string;
  category: string;
  budgeted: number;
  spent: number;
  period: string;
  color: string;
}

// Goal Interface
interface Goal {
  id: string;
  name: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: string;
  color: string;
}

// Mock Stats Data
export const mockStatsData: StatData[] = [
  {
    id: '1',
    title: 'Total Balance',
    value: '$45,231.89',
    change: '+$1,234.50',
    changeType: 'increase',
    icon: DollarSign,
    color: 'bg-blue-500'
  },
  {
    id: '2',
    title: 'Monthly Income',
    value: '$12,234.50',
    change: '+$456.00',
    changeType: 'increase',
    icon: TrendingUp,
    color: 'bg-green-500'
  },
  {
    id: '3',
    title: 'Monthly Expenses',
    value: '$8,654.32',
    change: '+$123.45',
    changeType: 'increase',
    icon: TrendingDown,
    color: 'bg-red-500'
  },
  {
    id: '4',
    title: 'Savings Rate',
    value: '29.2%',
    change: '+2.1%',
    changeType: 'increase',
    icon: CreditCard,
    color: 'bg-purple-500'
  }
];

// Mock Transactions Data
export const mockTransactions: Transaction[] = [
  {
    id: '1',
    description: 'Salary Deposit',
    amount: 5000,
    type: 'income',
    category: 'Salary',
    date: '2025-12-01',
    status: 'completed'
  },
  {
    id: '2',
    description: 'Coffee Shop',
    amount: -15.50,
    type: 'expense',
    category: 'Food & Dining',
    date: '2025-11-30',
    status: 'completed'
  },
  {
    id: '3',
    description: 'Grocery Store',
    amount: -125.30,
    type: 'expense',
    category: 'Groceries',
    date: '2025-11-29',
    status: 'completed'
  },
  {
    id: '4',
    description: 'Gas Station',
    amount: -45.00,
    type: 'expense',
    category: 'Transportation',
    date: '2025-11-28',
    status: 'completed'
  },
  {
    id: '5',
    description: 'Online Shopping',
    amount: -89.99,
    type: 'expense',
    category: 'Shopping',
    date: '2025-11-27',
    status: 'completed'
  },
  {
    id: '6',
    description: 'Freelance Project',
    amount: 750,
    type: 'income',
    category: 'Freelance',
    date: '2025-11-26',
    status: 'completed'
  }
];

// Mock Budgets Data
export const mockBudgets: Budget[] = [
  {
    id: '1',
    name: 'Food & Dining',
    category: 'Food',
    budgeted: 1000,
    spent: 750,
    period: 'December 2025',
    color: 'bg-blue-500'
  },
  {
    id: '2',
    name: 'Transportation',
    category: 'Transport',
    budgeted: 500,
    spent: 320,
    period: 'December 2025',
    color: 'bg-green-500'
  },
  {
    id: '3',
    name: 'Entertainment',
    category: 'Fun',
    budgeted: 300,
    spent: 180,
    period: 'December 2025',
    color: 'bg-purple-500'
  },
  {
    id: '4',
    name: 'Shopping',
    category: 'Retail',
    budgeted: 400,
    spent: 420,
    period: 'December 2025',
    color: 'bg-orange-500'
  }
];

// Mock Goals Data
export const mockGoals: Goal[] = [
  {
    id: '1',
    name: 'Emergency Fund',
    description: 'Build a 6-month emergency fund',
    targetAmount: 15000,
    currentAmount: 8500,
    targetDate: '2026-06-01',
    category: 'Emergency',
    color: 'bg-blue-500'
  },
  {
    id: '2',
    name: 'Vacation Fund',
    description: 'Save for summer vacation to Europe',
    targetAmount: 5000,
    currentAmount: 3200,
    targetDate: '2026-05-01',
    category: 'Travel',
    color: 'bg-green-500'
  },
  {
    id: '3',
    name: 'New Car',
    description: 'Down payment for a new car',
    targetAmount: 10000,
    currentAmount: 4500,
    targetDate: '2026-08-01',
    category: 'Auto',
    color: 'bg-red-500'
  }
];