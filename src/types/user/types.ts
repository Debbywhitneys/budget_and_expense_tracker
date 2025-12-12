// ============== USER TYPES ==============
import type { UserRoleType } from '../../constants/enums';

// Main User interface matching backend structure
export interface User {
  user_id: number;
  fullName: string;
  email: string;
  phoneNumber?: string;
  passwordHash: string; // Backend NOT NULL field
  hashedRefreshToken?: string;
  userRole: UserRoleType; // Backend enum with default USER
  currency?: string; // User's preferred currency (e.g., 'USD', 'KES', 'EUR')
  timezone?: string; // User's timezone
  profilePictureUrl?: string;
  createdAt: Date; // Backend auto-generated Date field
  updatedAt: Date; // Backend auto-generated Date field
}

// Login/Registration request
export interface AuthRequest {
  email: string;
  password: string;
  userRole?: UserRoleType;
}

// Login response matching backend JWT structure
export interface AuthResponse {
  user: {
    user_id: number;
    fullName: string;
    email: string;
    phoneNumber?: string;
    passwordHash: string; // Include passwordHash for consistency with User type
    hashedRefreshToken?: string;
    userRole: UserRoleType;
    currency?: string;
    timezone?: string;
    profilePictureUrl?: string;
    createdAt: Date;
    updatedAt: Date;
  };
  accessToken: string;
  refreshToken: string;
}

// Token refresh request
export interface RefreshTokenRequest {
  refreshToken: string;
}

// User profile info (without sensitive data)
export interface UserProfile {
  user_id: number;
  fullName: string;
  email: string;
  phoneNumber?: string;
  userRole: UserRoleType;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserAuthenticatedState {
    user: User | null
    token: string | null
    isAuthenticated: boolean
    loading: boolean
    error: string | null
  }
  
  export interface UserState {
    user: User | null;
    loading: boolean;
    error: string | null;
  }

// ============== CATEGORY TYPES ==============
export interface Category {
  id: number;
  user_id: number;
  name: string;
  type: 'income' | 'expense';
  icon?: string;
  currency: string;
  color?: string;
  isDefault?: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Computed fields from API
  this_month_amount?: number;
  transactions_count?: number;
}

export interface CreateCategory {
  user_id: number;
  name: string;
  type: 'income' | 'expense';
  icon?: string;
  currency: string;
  color?: string;
  isDefault?: boolean;
  isActive?: boolean;
}

export interface UpdateCategory {
  name?: string;
  type?: 'income' | 'expense';
  icon?: string;
  currency?: string;
  color?: string;
  isDefault?: boolean;
  isActive?: boolean;
}

export interface CategoryFilters {
  type?: string;
}

export interface CategoryStats {
  total_categories: number;
  expense_categories: number;
  income_categories: number;
  most_used: string;
}

// ============== ACCOUNT TYPES ==============
export interface Account {
  id: number;
  user_id: number;
  name: string;
  type: 'credit_card' | 'cash' | 'bank';
  currency: string;
  initial_balance: number;
  current_balance: number;
  institution_name?: string;
  account_number?: string;
  icon?: string;
  color?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Additional properties used in the UI
  is_archived?: boolean;
  is_default?: boolean;
  institution?: string;
  credit_limit?: number;
  notes?: string;
}

export interface CreateAccount {
  user_id: number;
  name: string;
  type: 'credit_card' | 'cash' | 'bank';
  currency: string;
  initial_balance: number;
  current_balance: number;
  institution_name?: string;
  account_number?: string;
  icon?: string;
  color?: string;
  isActive?: boolean;
}

export interface UpdateAccount {
  name?: string;
  type?: 'credit_card' | 'cash' | 'bank';
  currency?: string;
  initial_balance?: number;
  current_balance?: number;
  institution_name?: string;
  account_number?: string;
  icon?: string;
  color?: string;
  isActive?: boolean;
}

export interface AccountFilters {
  type?: string;
  search?: string;
}

export interface AccountStatistics {
  total_accounts: number;
  total_balance: number;
  bank_accounts: number;
  credit_cards: number;
  highest_balance: number;
  lowest_balance: number;
}

// ============== TRANSACTION TYPES ==============
export interface Transaction {
  id: number;
  user_id: number; // Backend NOT NULL
  account_id?: number; // Backend nullable: true (bigint)
  category_id?: number; // Backend nullable: true (bigint)
  amount: number; // Backend NOT NULL, requires positive validation
  type: 'income' | 'expense'; // Backend NOT NULL (enum TransactionType)
  description?: string; // Backend nullable: true
  transaction_date: string;
  createdAt: string;
  updatedAt: string;
  // Additional backend fields
  is_recurring?: boolean; // Backend nullable: true
  location?: string; // Backend nullable: true
  receipt_url?: string; // Backend nullable: true
  tags?: string; // Backend nullable: true
  notes?: string; // Backend nullable: true
  startDate?: string; // Backend nullable: true
  endDate?: string; // Backend nullable: true
  // UI display fields (populated by joins in queries)
  category?: {
    id: number;
    name: string;
    icon?: string;
    color?: string;
    type?: string;
  };
  account?: {
    id: number;
    name: string;
    type?: string;
  };
  time?: string;
  icon?: string;
  iconColor?: string;
  // Legacy fields for backward compatibility
  date?: string;
}

export interface CreateTransaction {
  user_id: number; // Backend NOT NULL
  amount: number; // Backend NOT NULL, requires positive validation
  type: 'income' | 'expense'; // Backend NOT NULL (enum TransactionType)
  description: string; // Backend nullable: true, but required in frontend form
  transaction_date: string; // Backend field name
  // Backend optional fields (nullable: true)
  account_id?: number;
  category_id?: number;
  is_recurring?: boolean;
  location?: string;
  receipt_url?: string;
  tags?: string;
  notes?: string;
  startDate?: string;
  endDate?: string;
}

export interface UpdateTransaction {
  account_id?: number; // Backend nullable: true
  category_id?: number; // Backend nullable: true
  amount?: number; // Backend NOT NULL, but optional for updates
  type?: 'income' | 'expense'; // Backend NOT NULL, but optional for updates
  description?: string; // Backend nullable: true
  transaction_date?: string;
  is_recurring?: boolean; // Backend nullable: true
  location?: string; // Backend nullable: true
  receipt_url?: string; // Backend nullable: true
  tags?: string; // Backend nullable: true
  notes?: string; // Backend nullable: true
  startDate?: string;
  endDate?: string;
}

export interface TransactionFilters {
  type?: string;
  dateRange?: string;
  category?: string;
  account?: string;
  category_id?: number;
  account_id?: number;
  start_date?: string;
  end_date?: string;
  search?: string;
  sort_by?: string;
  sort_order?: string;
}

// ============== BUDGET TYPES ==============
export interface Budget {
  id: number;
  user_id: number;
  category_id?: number;
  name: string;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate?: string;
  alertThreshold?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Computed fields
  spent?: number;
  remaining?: number;
  category_name?: string;
  icon?: string;
  color?: string;
  status?: 'active' | 'inactive' | 'expired';
}

export interface CreateBudget {
  user_id: number;
  category_id?: number;
  name: string;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate?: string;
  alertThreshold?: number;
  isActive?: boolean;
}

export interface UpdateBudget {
  category_id?: number;
  name?: string;
  amount?: number;
  period?: 'weekly' | 'monthly' | 'yearly';
  startDate?: string;
  endDate?: string;
  alertThreshold?: number;
  isActive?: boolean;
}

export interface BudgetFilters {
  period?: string;
  category?: string;
  search?: string;
}

export interface BudgetTransaction {
  id: number;
  description: string;
  amount: number;
  date: string;
  time?: string;
  category?: string;
  icon?: string;
  iconColor?: string;
}

export interface BudgetStatistics {
  daily_average: number;
  transactions_count: number;
  largest_purchase: number;
  budget_period: string;
  rollover_enabled: boolean;
}

// ============== FINANCIAL GOAL TYPES ==============
export interface FinancialGoal {
  id: number;
  user_id: number;
  description: string;
  targetAmount: number;
  currentAmount?: number;
  deadline?: string;
  category?: string;
  financialGoalType?: 'emergency_fund' | 'vacation' | 'purchase' | 'debt_payoff' | 'retirement' | 'other';
  priority?: 'low' | 'medium' | 'high';
  isAchieved: boolean;
  createdAt: string;
  updatedAt: string;
  // Computed fields
  progress_percentage?: number;
  days_remaining?: number;
  monthly_target?: number;
  status?: 'active' | 'achieved' | 'expired';
}

export interface CreateFinancialGoal {
  description: string;
  targetAmount: number;
  currentAmount?: number;
  deadline?: string;
  category?: string;
  financialGoalType?: 'emergency_fund' | 'vacation' | 'purchase' | 'debt_payoff' | 'retirement' | 'other';
  priority?: 'low' | 'medium' | 'high';
  isAchieved?: boolean;
}

export interface UpdateFinancialGoal {
  description?: string;
  targetAmount?: number;
  currentAmount?: number;
  deadline?: string;
  category?: string;
  financialGoalType?: 'emergency_fund' | 'vacation' | 'purchase' | 'debt_payoff' | 'retirement' | 'other';
  priority?: 'low' | 'medium' | 'high';
  isAchieved?: boolean;
}

export interface FinancialGoalFilters {
  status?: string;
  category?: string;
  search?: string;
}

export interface FinancialGoalStatistics {
  total_goals: number;
  achieved_goals: number;
  active_goals: number;
  total_saved: number;
  total_target: number;
  average_progress: number;
  goals_achieved_this_month: number;
}

export interface GoalAllocation {
  goal_id: number;
  amount: number;
  description?: string;
}

// ============== GROUP TYPES ==============
export interface Group {
  id: number;
  name: string;
  description?: string;
  groupType: 'couples' | 'organizations' | 'family' | 'friends' | 'roommates' | 'others'; // Backend NOT NULL, no default
  image_url?: string; // Backend field name
  isActive: boolean; // Backend NOT NULL with default 1
  user_id: number; // Backend NOT NULL
  created_at: string; // Backend auto-generated
  updated_at: string; // Backend auto-generated
  // Computed fields
  member_count?: number;
  total_expenses?: number;
  your_role?: 'admin' | 'member';
}

export interface CreateGroup {
  name: string;
  description?: string;
  groupType: 'couples' | 'organizations' | 'family' | 'friends' | 'roommates' | 'others'; // Backend NOT NULL, no default
  image_url?: string;
  isActive?: boolean; // Backend NOT NULL with default 1
}

export interface UpdateGroup {
  name?: string;
  description?: string;
  groupType?: 'couples' | 'organizations' | 'family' | 'friends' | 'roommates' | 'others'; // Backend NOT NULL, but optional for updates
  image_url?: string;
  isActive?: boolean; // Backend NOT NULL with default 1, but optional for updates
}

export interface GroupFilters {
  role?: string;
  search?: string;
}

export interface GroupWithRole extends Group {
  role?: 'admin' | 'member';
  memberCount?: number;
  totalBalance?: number;
  color?: string; // optional, frontend only
}

export interface GroupMember {
  id: number;
  group_id: number;
  user_id: number;
  role: 'admin' | 'member';
  joinedAt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Computed fields
  email?: string;
  name?: string;
  total_owed?: number;
  total_paid?: number;
  settlement_status?: 'owe' | 'owed' | 'settled';
}

export interface InviteGroupMember {
  user_id?: number;
  email?: string;
  role?: 'admin' | 'member';
}

// ============== GROUP EXPENSE TYPES ==============

// Split method enum for consistency - matching backend expectations
export type SplitMethod = 'equal' | 'percentage' | 'exact_amount' | 'shares';

export interface GroupExpense {
  id: number;
  group_id: number; // Backend NOT NULL
  paid_by_id: number; // Backend NOT NULL
  name: string; // Backend NOT NULL
  description?: string;
  total_amount: number; // Backend NOT NULL
  currency: string; // Backend NOT NULL
  category_id?: number;
  expenseDate: string; // Backend NOT NULL, no default
  receipt_url?: string;
  notes?: string;
  split_method: SplitMethod; // Backend NOT NULL, no default - CRITICAL
  isSettled: boolean; // Backend NOT NULL with default 0
  createdAt: string; // Backend auto-generated
  updatedAt: string; // Backend auto-generated
  // Computed fields
  paidBy?: {
    user_id: number;
    fullName: string;
    email: string;
  };
  splits?: RecurringSplit[];
  split_count?: number;
  your_share?: number;
  settlement_status?: 'pending' | 'settled';
}

export interface CreateGroupExpense {
  group_id: number; // Backend NOT NULL
  paid_by_id: number; // Backend NOT NULL
  name: string; // Backend NOT NULL
  description?: string;
  total_amount: number; // Backend NOT NULL
  currency: string; // Backend NOT NULL
  category_id?: number;
  expenseDate: string; // Backend NOT NULL, no default
  receipt_url?: string;
  notes?: string;
  split_method: SplitMethod; // Backend NOT NULL, no default - CRITICAL
  isSettled?: boolean; // Backend NOT NULL with default 0
  members: {
    user_id: number;
    amount?: number;
    percentage?: number;
  }[];
}

export interface UpdateGroupExpense {
  name?: string;
  description?: string;
  total_amount?: number;
  currency?: string;
  category_id?: number;
  expenseDate?: string;
  receipt_url?: string;
  notes?: string;
  split_method?: SplitMethod;
  isSettled?: boolean;
}

export interface GroupExpenseParticipant {
  user_id: number;
  email: string;
  name: string;
  amount: number;
  paid: boolean;
  settled: boolean;
}

export interface GroupExpenseFilters {
  status?: string;
  category?: string;
  dateRange?: string;
  search?: string;
  is_settled?: string;
}

export interface GroupSettlement {
  id: number;
  group_id: number;
  payer_id: number;
  amount: number;
  paymentMethod?: string;
  referenceNumber?: string;
  notes?: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGroupSettlement {
  group_id: number;
  payer_id: number;
  amount: number;
  paymentMethod?: string;
  referenceNumber?: string;
  notes?: string;
  date: string;
}

// ============== EXPENSE SPLITS TYPES ==============
export interface RecurringSplit {
  id: number;
  group_expense_id?: number;
  user_id: number;
  amountOwed: number;
  amountPaid?: number;
  isSettled: boolean;
  settled_at?: string;
  createdAt: string;
  updatedAt: string;
}

// ============== COMBINED TYPES FOR VIEWS ==============
// export interface TransactionWithDetails extends Transaction {
//   category?: Category;
//   account?: Account;
// }

// export interface BudgetWithDetails extends Budget {
//   category?: Category;
// }

// export interface UserWithFinances extends User {
//   accounts?: Account[];
//   transactions?: Transaction[];
//   budgets?: Budget[];
//   goals?: FinancialGoal[];
// }

// ============== REPORTS TYPES ==============
export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  incomeChange: number;
  expensesChange: number;
  savingsChange: number;
  rateChange: number;
}

export interface CategorySpending {
  category_id: number;
  category_name: string;
  amount: number;
  transaction_count: number;
  percentage: number;
  icon: string;
  color: string;
  trend: 'up' | 'down' | 'stable';
  trend_percentage: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    color: string;
  }[];
}

export interface TimeSeriesData {
  date: string;
  income: number;
  expenses: number;
  net: number;
}

export interface FinancialInsight {
  id: string;
  type: 'success' | 'warning' | 'info';
  title: string;
  message: string;
  icon: string;
  action?: {
    label: string;
    url: string;
  };
}

export interface ReportsFilters {
  dateRange?: string;
  startDate?: string;
  endDate?: string;
  categories?: string[];
  accounts?: string[];
}

export interface ReportsData {
  summary: FinancialSummary;
  categorySpending: CategorySpending[];
  timeSeriesData: TimeSeriesData[];
  insights: FinancialInsight[];
  charts: {
    incomeVsExpenses: ChartData;
    spendingByCategory: ChartData;
  };
}

export interface ExportReportRequest {
  type: 'pdf' | 'excel' | 'csv';
  format: 'summary' | 'detailed' | 'transactions';
  filters: ReportsFilters;
}

export interface ExportReportResponse {
  download_url: string;
  expires_at: string;
}

// ============== SETTINGS TYPES ==============
export interface UserSettingsProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  timezone: string;
  avatar?: string;
  bio?: string;
  location?: string;
}

export interface UpdateUserProfile extends Partial<UserSettingsProfile> {
  currentPassword?: string;
}

export interface NotificationSettings {
  transaction_alerts: boolean;
  budget_warnings: boolean;
  goal_reminders: boolean;
  group_activity: boolean;
  weekly_reports: boolean;
  email_notifications: boolean;
  push_notifications: boolean;
  sms_alerts: boolean;
}

export interface PrivacySettings {
  profileVisibility: 'private' | 'group_members' | 'public';
  dataAnalytics: boolean;
  marketingCommunications: boolean;
  shareDataWithPartners: boolean;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  lastPasswordChange: string;
  activeSessions: ActiveSession[];
}

export interface ActiveSession {
  id: string;
  deviceName: string;
  deviceType: 'mobile' | 'desktop' | 'tablet';
  location: string;
  lastActivity: string;
  current: boolean;
}

export interface ThemeSettings {
  mode: 'light' | 'dark' | 'auto';
  primaryColor?: string;
  fontSize?: 'small' | 'medium' | 'large';
}

export interface UserSettings {
  profile: UserSettingsProfile;
  notifications: NotificationSettings;
  privacy: PrivacySettings;
  security: SecuritySettings;
  theme: ThemeSettings;
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ExportUserDataRequest {
  format: 'json' | 'csv' | 'excel';
  include: {
    transactions: boolean;
    budgets: boolean;
    categories: boolean;
    accounts: boolean;
    groups: boolean;
  };
}

export interface ExportUserDataResponse {
  downloadUrl: string;
  fileName: string;
  expiresAt: string;
}

export interface DeleteAccountRequest {
  password: string;
  confirmation: string;
  reason?: string;
}

// ============== ANALYTICS TYPES ==============

// Dashboard summary matching actual backend API response
export interface DashboardSummary {
  // Net worth and balance information
  net_worth?: number;
  net_worth_change?: number;
  net_worth_change_percentage?: number;
  total_balance?: number;
  total_income?: number;
  total_expenses?: number;
  
  // Current month data
  current_month: {
    income: number;
    expense: number;
    net: number;
    savings_rate: number;
  };
  
  // Previous month data for comparison
  previous_month: {
    income: number;
    expense: number;
    net: number;
    savings_rate?: number;
  };
  
  // Budget summary
  budget_summary: {
    total_budgeted: number;
    total_spent: number;
    remaining: number;
    percentage_used: number;
  };
  
  // Budget vs actual data
  budget_vs_actual?: {
    overspent: number;
    underspent: number;
  };
  
  // Savings rate changes
  savings_rate?: number;
  savings_rate_change?: number;
  
  // Top expenses and recent transactions
  top_expenses: Array<{
    id: number;
    name: string;
    amount: number;
    date: string;
    category: string;
  }>;
  recent_transactions: Transaction[];
}

// Backend analytics endpoint: /analytics/spending-by-category
export interface SpendingByCategory {
  category: string;
  amount: number;
  percentage: number;
}

// Backend analytics endpoint: /analytics/income-expense-trends
export interface IncomeExpenseTrends {
  period: string;
  income: number;
  expense: number;
  net: number;
}

// Backend analytics filters
export interface AnalyticsFilters {
  userId?: number;
  startDate?: string;
  endDate?: string;
  groupBy?: 'day' | 'month';
  period?: string;
  categories?: string[];
  accounts?: string[];
}

// Budget vs Actual comparison (backend endpoint: /budgets/vs-actual)
export interface BudgetVsActual {
  budget_id: number;
  name: string;
  period: string;
  budget_amount: number;
  actual_amount: number;
  variance: number;
  percentage_used: number;
}

// Budget rollover request (backend endpoint: POST /budgets/rollover)
export interface BudgetRolloverRequest {
  budget_ids: number[];
  rollover_type: 'full' | 'partial';
  rollover_percentage?: number;
}

// Budget rollover response
export interface BudgetRolloverResponse {
  success: boolean;
  message: string;
  rolled_over_budgets: number;
}

// ============== NOTIFICATIONS TYPES ==============
// NotificationType const object matching backend (enum replacement for erableSyntaxOnly compatibility)
export const NotificationType = {
  budget_alert: 'budget_alert',
  bill_reminder: 'bill_reminder',
  goal_milestone: 'goal_milestone',
  settlement_request: 'settlement_request',
  group_expense_created: 'group_expense_created',
} as const;

export type NotificationType = typeof NotificationType[keyof typeof NotificationType];

// Notification entity matching backend exactly
export interface Notification {
  id: number;
  user_id: number;
  type?: NotificationType;
  message?: string;
  title?: string;
  action_url?: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
}

// Create notification request
export interface CreateNotificationRequest {
  type: NotificationType;
  message?: string;
  title?: string;
  action_url?: string;
  user_id: number;
}

// Unread count response
export interface UnreadCountResponse {
  unread_count: number;
}

// Mark all as read response
export interface MarkAllAsReadResponse {
  message: string;
  marked_as_read: number;
}

export interface NotificationFilters {
  unread_only?: string;
  type?: string;
  search?: string;
  dateRange?: string;
}

export interface NotificationStatistics {
  total: number;
  unread: number;
  by_type: Record<string, number>;
  this_week: number;
  this_month: number;
}

// ============== RECURRING TRANSACTIONS TYPES ==============
export interface RecurringTransaction {
  id: number;
  user_id: number;
  amount: number;
  type: 'income' | 'expense';
  description?: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate?: string;
  nextOccurrenceDate: string;
  isActive: boolean;
  account_id: number;
  category_id: number;
  createdAt: string;
  updatedAt: string;
}