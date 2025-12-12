// ============== GROUP ADMIN CORE TYPES ==============
import type { ReactNode } from 'react';

export type Role = 'ADMIN' | 'MEMBER'; // Removed VIEWER - backend only supports admin/member
export type Status = 'active' | 'pending';
export type Page = 'dashboard' | 'members' | 'permissions' | 'settings' | 'accounts' | 'transactions' | 'budgets' | 'reports' | 'groups';

// Backend role types (lowercase for API compatibility)
export type BackendRole = 'admin' | 'member';

// ============== GROUP MANAGEMENT TYPES ==============
// Using standardized Group interface from user types to avoid conflicts
export interface Group {
  id: number;
  name: string;
  description?: string;
  groupType: 'couples' | 'organizations' | 'family' | 'friends' | 'roommates' | 'others';
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Computed fields
  member_count?: number;
  total_expenses?: number;
  your_role?: 'admin' | 'member';
}

export interface CreateGroup {
  name: string;
  description?: string;
  groupType: 'couples' | 'organizations' | 'family' | 'friends' | 'roommates' | 'others';
  imageUrl?: string;
  isActive?: boolean;
}

export interface UpdateGroup {
  name?: string;
  description?: string;
  groupType?: 'couples' | 'organizations' | 'family' | 'friends' | 'roommates' | 'others';
  imageUrl?: string;
  isActive?: boolean;
}

export interface GroupFilters {
  role?: BackendRole | 'all';
  search?: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: Status;
  avatar: string;
}

export interface GroupMember {
  id: number;
  groupId: number;
  userId: number;
  email: string;
  name: string;
  role: 'admin' | 'member';
  status?: 'active' | 'pending';
  joinedAt: string;
  totalOwed: number;
  totalPaid: number;
  settlementStatus: 'owe' | 'owed' | 'settled';
}

export interface InviteGroupMember {
  email: string;
  role?: 'admin' | 'member';
}

// ============== GROUP EXPENSES TYPES ==============
export interface GroupExpense {
  id: number;
  name: string;
  description?: string;
  total_amount: number;
  amount?: number; // Alias for total_amount for compatibility
  currency: string;
  category?: string;
  group_id: number;
  created_by: number;
  paid_by_name?: string; // Name of the person who paid
  date?: string; // Expense date
  created_at: string;
  updated_at: string;
  // Computed fields
  split_count: number;
  your_share: number;
  settlement_status: 'pending' | 'settled';
}

export interface CreateGroupExpense {
  name: string;
  description?: string;
  total_amount: number;
  currency?: string;
  category?: string;
  group_id: number;
  created_by: number;
  split_method: 'equal' | 'custom';
  participants: GroupExpenseParticipant[];
}

export interface UpdateGroupExpense {
  name?: string;
  description?: string;
  total_amount?: number;
  currency?: string;
  category?: string;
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
  status?: 'pending' | 'settled' | 'all';
  category?: string;
  dateRange?: 'last30' | 'last90' | 'thisYear';
  search?: string;
}

// ============== SETTLEMENTS TYPES ==============
export interface GroupSettlement {
  id: number;
  group_id: number;
  from_user_id: number;
  to_user_id: number;
  amount: number;
  description?: string;
  status: 'pending' | 'completed';
  created_at: string;
  completed_at?: string;
  from_user_name: string;
  to_user_name: string;
}

export interface CreateGroupSettlement {
  group_id: number;
  to_user_id: number;
  amount: number;
  description?: string;
}

// ============== EXPENSE SPLITS TYPES ==============
export interface ExpenseSplit {
  id: number;
  expense_id: number;
  group_id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  amount: number;
  amount_paid: number;
  amount_owed: number;
  split_percentage: number;
  split_method: 'equal' | 'percentage' | 'exact_amount' | 'shares';
  paid_status: 'pending' | 'partial' | 'paid';
  settlement_status: 'pending' | 'settled';
  created_at: string;
  updated_at: string;
}

export interface CreateExpenseSplit {
  expense_id: number;
  group_id: number;
  user_id: number;
  amount: number;
  split_percentage?: number;
  split_method: 'equal' | 'percentage' | 'exact_amount' | 'shares';
}

export interface UpdateExpenseSplit {
  amount?: number;
  split_percentage?: number;
  split_method?: 'equal' | 'percentage' | 'exact_amount' | 'shares';
  amount_paid?: number;
  paid_status?: 'pending' | 'partial' | 'paid';
}

export interface SplitSuggestion {
  method: 'equal' | 'percentage' | 'exact_amount' | 'shares';
  description: string;
  participants: Array<{
    user_id: number;
    user_name: string;
    suggested_amount: number;
    split_percentage: number;
  }>;
  total_amount: number;
  total_participants: number;
}

// ============== ROLE CONVERSION UTILITIES ==============

export const roleToBackend = (role: Role): BackendRole => {
  switch (role) {
    case 'ADMIN': return 'admin';
    case 'MEMBER': return 'member';
    default: return 'member';
  }
};

// Convert backend role (API) to frontend role (UI)
export const roleToFrontend = (backendRole: BackendRole): Role => {
  switch (backendRole) {
    case 'admin': return 'ADMIN';
    case 'member': return 'MEMBER';
    default: return 'MEMBER';
  }
};

// ============== LEGACY UI TYPES (for backward compatibility) ==============
export interface Budget {
  id: string;
  name: string;
  spent: number;
  total: number;
  color: string;
}

// Legacy Transaction interface removed - use Transaction from user/types.ts instead
export interface Activity {
  id: string;
  description: string;
  time: string;
  icon: ReactNode;
  color: string;
}

export interface Permissions {
  canViewTransactions: Record<Role, boolean>;
  canAddTransactions: Record<Role, boolean>;
  canEditBudgets: Record<Role, boolean>;
  canInviteMembers: Record<Role, boolean>;
  canManagePermissions: Record<Role, boolean>;
}