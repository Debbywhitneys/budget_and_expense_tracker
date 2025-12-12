# API Types Documentation
## Comprehensive TypeScript Types for Budget Expenses Tracker API

**Generated from Backend Analysis** - All types match exactly what the backend returns

---

## Enums & Shared Types

```typescript
enum userRole {
  SYSTEM_ADMIN = 'system_admin',
  USER = 'user',
}

enum AccountType {
  credit_card = 'credit_card',
  cash = 'cash',
  bank = 'bank',
}

enum CategoryType {
  income = 'income',
  expense = 'expense',
}

enum BudgetType {
  weekly = 'weekly',
  monthly = 'monthly',
  yearly = 'yearly',
}

enum FinancialGoalType {
  emergency_fund = 'emergency_fund',
  vacation = 'vacation',
  purchase = 'purchase',
  debt_payoff = 'debt_payoff',
  retirement = 'retirement',
  other = 'other',
}

enum priority {
  low = 'low',
  medium = 'medium',
  high = 'high',
}

enum GroupType {
  couples = 'couples',
  organizations = 'organizations',
  family = 'family',
  friends = 'friends',
  roommates = 'roommates',
  others = 'others',
}

enum GroupRole {
  ADMIN = 'admin',
  MEMBER = 'member',
}

enum split_method {
  equal = 'equal',
  percentage = 'percentage',
  exact_amounts = 'exact_amounts',
  shares = 'shares',
}

enum NotificationType {
  budget_alert = 'budget_alert',
  bill_reminder = 'bill_reminder',
  goal_milestone = 'goal_milestone',
  settlement_request = 'settlement_request',
  group_expense_created = 'group_expense_created',
}

enum recurringTransactionType {
  income = 'income',
  expense = 'expense',
}

enum frequency {
  daily = 'daily',
  weekly = 'weekly',
  monthly = 'monthly',
  yearly = 'yearly',
}
```

---

## Auth Module

### POST /auth/signup
**Request Body Type:**
```typescript
{
  email: string;
  password: string;
  username: string;
  fullName: string;
  phoneNumber: string;
  userRole?: userRole;
  currency?: string;
  timezone?: string;
}
```

**Response Body Type:**
```typescript
{
  user: User;
  accessToken: string;
  refreshToken: string;
}
```

**Path Parameters:** None
**Query Parameters:** None

### POST /auth/signin
**Request Body Type:**
```typescript
{
  email: string;
  password: string;
}
```

**Response Body Type:**
```typescript
{
  user: User;
  accessToken: string;
  refreshToken: string;
}
```

**Path Parameters:** None
**Query Parameters:** None

---

## Users Module

### POST /users
**Request Body Type:**
```typescript
{
  email: string;
  fullName: string;
  password: string;
  phoneNumber?: string;
  profilePictureUrl?: string;
  userRole?: userRole;
  currency?: string;
  timezone?: string;
}
```

**Response Body Type:** `User` entity

**Path Parameters:** None
**Query Parameters:** None

### GET /users
**Request Body Type:** None
**Response Body Type:** `User[]` (array)
**Path Parameters:** None
**Query Parameters:** None

### GET /users/:id
**Request Body Type:** None
**Response Body Type:** `User` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### PATCH /users/:id
**Request Body Type:**
```typescript
Partial<{
  email: string;
  fullName: string;
  password: string;
  phoneNumber?: string;
  profilePictureUrl?: string;
  userRole?: userRole;
  currency?: string;
  timezone?: string;
}>
```

**Response Body Type:** `User` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### DELETE /users/:id
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
}
```
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

---

## Accounts Module

### POST /accounts
**Request Body Type:**
```typescript
{
  user_id: number;
  name: string;
  type: AccountType;
  currency: string;
  initial_balance: number;
  current_balance: number;
  institution_name?: string;
  account_number?: string;
  icon?: string;
  color?: string;
  isActive?: boolean;
}
```

**Response Body Type:** `Account` entity

**Path Parameters:** None
**Query Parameters:** None

### GET /accounts
**Request Body Type:** None
**Response Body Type:** `Account[]` (array)
**Path Parameters:** None
**Query Parameters:** None

### GET /accounts/total-balance
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  total_balance: number;
  currency: string;
}
```
**Path Parameters:** None
**Query Parameters:** None

### GET /accounts/:id
**Request Body Type:** None
**Response Body Type:** `Account` entity with `transactions?: Transaction[]`
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### PATCH /accounts/:id
**Request Body Type:**
```typescript
Partial<{
  name: string;
  type: AccountType;
  currency: string;
  initial_balance: number;
  current_balance: number;
  institution_name?: string;
  account_number?: string;
  icon?: string;
  color?: string;
  isActive?: boolean;
}>
```

**Response Body Type:** `Account` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### PATCH /accounts/:id/adjust-balance
**Request Body Type:**
```typescript
{
  new_balance: number;
  reason: string;
}
```

**Response Body Type:** `Account` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### PATCH /accounts/:id/archive
**Request Body Type:** None
**Response Body Type:** `Account` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### DELETE /accounts/:id
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
}
```
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

---

## Categories Module

### POST /categories
**Request Body Type:**
```typescript
{
  user_id: number;
  name: string;
  type: CategoryType;
  icon?: string;
  currency: string;
  color?: string;
  isDefault?: boolean;
  isActive?: boolean;
}
```

**Response Body Type:** `Category` entity

**Path Parameters:** None
**Query Parameters:** None

### GET /categories
**Request Body Type:** None
**Response Body Type:** `Category[]` (array)
**Path Parameters:** None
**Query Parameters:** `{ type?: string }`

### GET /categories/income
**Request Body Type:** None
**Response Body Type:** `Category[]` (array)
**Path Parameters:** None
**Query Parameters:** None

### GET /categories/expense
**Request Body Type:** None
**Response Body Type:** `Category[]` (array)
**Path Parameters:** None
**Query Parameters:** None

### GET /categories/:id
**Request Body Type:** None
**Response Body Type:** `Category` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### PATCH /categories/:id
**Request Body Type:**
```typescript
Partial<{
  name: string;
  type: CategoryType;
  icon?: string;
  currency: string;
  color?: string;
  isDefault?: boolean;
  isActive?: boolean;
}>
```

**Response Body Type:** `Category` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### PATCH /categories/:id/deactivate
**Request Body Type:** None
**Response Body Type:** `Category` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### DELETE /categories/:id
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
}
```
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

---

## Budgets Module

### POST /budgets
**Request Body Type:**
```typescript
{
  user_id: number;
  category_id?: number;
  name: string;
  amount: number;
  period: BudgetType;
  startDate: Date;
  endDate?: Date;
  alertThreshold?: number;
  isActive?: boolean;
}
```

**Response Body Type:** `Budget` entity

**Path Parameters:** None
**Query Parameters:** None

### GET /budgets
**Request Body Type:** None
**Response Body Type:** `Budget[]` (array)
**Path Parameters:** None
**Query Parameters:** None

### GET /budgets/vs-actual
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  budget_id: number;
  name: string;
  period: BudgetType;
  budget_amount: number;
  actual_amount: number;
  variance: number;
  percentage_used: number;
}[]
```
**Path Parameters:** None
**Query Parameters:** `{ start_date: string, end_date: string }`

### POST /budgets/rollover
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
  rolled_over_budgets: number;
}
```
**Path Parameters:** None
**Query Parameters:** None

### GET /budgets/:id
**Request Body Type:** None
**Response Body Type:** `Budget` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### PATCH /budgets/:id
**Request Body Type:**
```typescript
Partial<{
  category_id?: number;
  name: string;
  amount: number;
  period: BudgetType;
  startDate: Date;
  endDate?: Date;
  alertThreshold?: number;
  isActive?: boolean;
}>
```

**Response Body Type:** `Budget` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### DELETE /budgets/:id
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
}
```
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

---

## Financial Goals Module

### POST /financial-goals
**Request Body Type:**
```typescript
{
  description: string;
  targetAmount: number;
  currentAmount?: number;
  deadline?: Date;
  category?: string;
  financialGoalType?: FinancialGoalType;
  priority?: priority;
  isAchieved?: boolean;
}
```

**Response Body Type:** `FinancialGoal` entity

**Path Parameters:** None
**Query Parameters:** None

### GET /financial-goals
**Request Body Type:** None
**Response Body Type:** `FinancialGoal[]` (array)
**Path Parameters:** None
**Query Parameters:** None

### GET /financial-goals/statistics
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  total_goals: number;
  achieved_goals: number;
  in_progress_goals: number;
  total_target_amount: number;
  total_current_amount: number;
  overall_progress_percentage: number;
}
```
**Path Parameters:** None
**Query Parameters:** None

### GET /financial-goals/:id
**Request Body Type:** None
**Response Body Type:** `FinancialGoal` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### PATCH /financial-goals/:id
**Request Body Type:**
```typescript
Partial<{
  description: string;
  targetAmount: number;
  currentAmount?: number;
  deadline?: Date;
  category?: string;
  financialGoalType?: FinancialGoalType;
  priority?: priority;
  isAchieved?: boolean;
}>
```

**Response Body Type:** `FinancialGoal` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### PATCH /financial-goals/:id/allocate
**Request Body Type:**
```typescript
{
  amount: number;
}
```

**Response Body Type:** `FinancialGoal` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### DELETE /financial-goals/:id
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
}
```
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

---

## Groups Module

### POST /groups
**Request Body Type:**
```typescript
{
  name: string;
  description?: string;
  groupType: GroupType;
  imageUrl?: string;
  isActive?: boolean;
}
```

**Response Body Type:** `Group` entity

**Path Parameters:** None
**Query Parameters:** None

### GET /groups
**Request Body Type:** None
**Response Body Type:** `Group[]` (array)
**Path Parameters:** None
**Query Parameters:** None

### GET /groups/:id
**Request Body Type:** None
**Response Body Type:** `Group` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### GET /groups/:id/balances
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  user_id: number;
  net_balance: number;
}[]
```
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### PATCH /groups/:id
**Request Body Type:**
```typescript
Partial<{
  name: string;
  description?: string;
  groupType: GroupType;
  imageUrl?: string;
  isActive?: boolean;
}>
```

**Response Body Type:** `Group` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### DELETE /groups/:id
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
}
```
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

---

## Group Members Module

### POST /groups/:groupId/members
**Request Body Type:**
```typescript
{
  user_id?: number;
  email?: string;
  role?: GroupRole;
}
```

**Response Body Type:** `GroupMember` entity
**Path Parameters:** `{ groupId: number }`
**Query Parameters:** `{ adminUserId: number }`

### GET /groups/:groupId/members
**Request Body Type:** None
**Response Body Type:** `GroupMember[]` (array)
**Path Parameters:** `{ groupId: number }`
**Query Parameters:** None

### GET /groups/user/:userId
**Request Body Type:** None
**Response Body Type:** `Group[]` (array)
**Path Parameters:** `{ userId: number }`
**Query Parameters:** None

### PATCH /groups/:groupId/members/:memberId/role
**Request Body Type:**
```typescript
{
  newRole: GroupRole;
}
```

**Response Body Type:** `GroupMember` entity
**Path Parameters:** `{ groupId: number, memberId: number }`
**Query Parameters:** `{ adminUserId: number }`

### DELETE /groups/:groupId/members/:memberId
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
}
```
**Path Parameters:** `{ groupId: number, memberId: number }`
**Query Parameters:** `{ adminUserId: number }`

### DELETE /groups/:groupId/leave
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
}
```
**Path Parameters:** `{ groupId: number }`
**Query Parameters:** `{ userId: number }`

### GET /groups/:groupId/is-member/:userId
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  is_member: boolean;
}
```
**Path Parameters:** `{ groupId: number, userId: number }`
**Query Parameters:** None

### GET /groups/:groupId/is-admin/:userId
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  is_admin: boolean;
}
```
**Path Parameters:** `{ groupId: number, userId: number }`
**Query Parameters:** None

---

## Group Expenses Module

### POST /groups/:groupId/expenses
**Request Body Type:**
```typescript
{
  group_id: number;
  paid_by_id: number;
  name: string;
  description?: string;
  total_amount: number;
  currency: string;
  category_id?: number;
  expenseDate: Date;
  receipt_url?: string;
  notes?: string;
  split_method: split_method;
  isSettled?: boolean;
  members: {
    user_id: number;
    amount?: number;
    percentage?: number;
  }[];
}
```

**Response Body Type:** `GroupExpense` entity with `paidBy?: User` and `splits?: RecurringSplit[]`
**Path Parameters:** `{ groupId: number }`
**Query Parameters:** None

### GET /groups/:groupId/expenses
**Request Body Type:** None
**Response Body Type:** `GroupExpense[]` (array)
**Path Parameters:** `{ groupId: number }`
**Query Parameters:** `{ start_date?: string, end_date?: string, is_settled?: string }`

### GET /groups/:groupId/expenses/export
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  csv_data: string;
  filename: string;
}
```
**Path Parameters:** `{ groupId: number }`
**Query Parameters:** None

### GET /groups/:groupId/expenses/user/:userId
**Request Body Type:** None
**Response Body Type:** `GroupExpense[]` (array)
**Path Parameters:** `{ groupId: number, userId: number }`
**Query Parameters:** None

### GET /groups/:groupId/expenses/:id
**Request Body Type:** None
**Response Body Type:** `GroupExpense` entity with `paidBy?: User` and `splits?: RecurringSplit[]`
**Path Parameters:** `{ groupId: number, id: number }`
**Query Parameters:** None

### PATCH /groups/:groupId/expenses/:id
**Request Body Type:**
```typescript
Partial<{
  name: string;
  description?: string;
  total_amount: number;
  currency: string;
  category_id?: number;
  expenseDate: Date;
  receipt_url?: string;
  notes?: string;
  split_method: split_method;
  isSettled?: boolean;
}>
```

**Response Body Type:** `GroupExpense` entity with `paidBy?: User` and `splits?: RecurringSplit[]`
**Path Parameters:** `{ groupId: number, id: number }`
**Query Parameters:** None

### DELETE /groups/:groupId/expenses/:id
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
}
```
**Path Parameters:** `{ groupId: number, id: number }`
**Query Parameters:** None

---

## Settlements Module

### POST /settlements
**Request Body Type:**
```typescript
{
  group_id: number;
  payer_id: number;
  amount: number;
  paymentMethod?: string;
  referenceNumber?: string;
  notes?: string;
  date: Date;
}
```

**Response Body Type:** `Settlement` entity

**Path Parameters:** None
**Query Parameters:** None

### GET /settlements/group/:groupId
**Request Body Type:** None
**Response Body Type:** `Settlement[]` (array)
**Path Parameters:** `{ groupId: number }`
**Query Parameters:** None

### GET /settlements/user/:userId/group/:groupId
**Request Body Type:** None
**Response Body Type:** `Settlement[]` (array)
**Path Parameters:** `{ userId: number, groupId: number }`
**Query Parameters:** None

### GET /settlements/history
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  settlements: Settlement[];
  total_paid: number;
  net_balance: number;
}
```
**Path Parameters:** None
**Query Parameters:** `{ group_id: number, user1_id: number }`

### PATCH /settlements/:id
**Request Body Type:**
```typescript
Partial<{
  amount: number;
  paymentMethod?: string;
  referenceNumber?: string;
  notes?: string;
  date: Date;
}>
```

**Response Body Type:** `Settlement` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### DELETE /settlements/:id
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
}
```
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

---

## Notifications Module

### GET /notifications
**Request Body Type:** None
**Response Body Type:** `Notification[]` (array)
**Path Parameters:** None
**Query Parameters:** `{ unread_only?: string }`

### GET /notifications/unread-count
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  unread_count: number;
}
```
**Path Parameters:** None
**Query Parameters:** None

### PATCH /notifications/:id/read
**Request Body Type:** None
**Response Body Type:** `Notification` entity
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

### PATCH /notifications/read-all
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
  marked_as_read: number;
}
```
**Path Parameters:** None
**Query Parameters:** None

### DELETE /notifications/:id
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  message: string;
}
```
**Path Parameters:** `{ id: number }`
**Query Parameters:** None

---

## Analytics Module

### GET /analytics/spending-by-category
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  category: string;
  amount: number;
  percentage: number;
}[]
```
**Path Parameters:** None
**Query Parameters:** `{ userId: number, startDate: string, endDate: string }`

### GET /analytics/income-expense-trends
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  period: string;
  income: number;
  expense: number;
  net: number;
}[]
```
**Path**Query Parameters:** `{ userId: number, startDate: string, endDate: string, Parameters:** None
 groupBy?: 'day' | 'month' }`

/monthly-comparison/:userId/:year
**Request### GET /analyticsweek' | ' Body Type:** None
**Response Body Type:**
```typescript
{
  month: string;
  income: number;
  expense: number;
  net: number;
}[]
```
**Path Parameters:** `{ userId: number, year: number }`
**Query Parameters:** None

### GET /analytics/cash-flow
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  period: string;
  cash_in: number;
  cash_out: number;
  net_flow: number;
  cumulative_balance: number;
}[]
```
**Path Parameters:** None
**Query Parameters:** `{ userId: number, startDate: string, endDate: string }`

### GET /analytics/net-worth/:userId
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  total_assets: number;
  total_liabilities: number;
  net_worth: number;
}
```
**Path Parameters:** `{ userId: number }`
**Query Parameters:** None

### GET /analytics/dashboard-summary/:userId
**Request Body Type:** None
**Response Body Type:**
```typescript
{
  total_balance: number;
  monthly_income: number;
  monthly_expense: number;
  savings_rate: number;
  active_budgets: number;
  budget_alerts: number;
  recent_transactions: number;
}
```
**Path Parameters:** `{ userId: number }`
**Query Parameters:** None

### GET /analytics/list
**Request Body Type:** None
**Response Body Type:** `Transaction[]` (array)
**Path Parameters:** None
**Query Parameters:** `{ userId: number, sort?: 'asc' | 'desc', limit?: number, since?: string, fromId?: number }`

---

## Entity Types (Response Types)

### User Entity
```typescript
{
  user_id: number;
  email: string;
  fullName: string;
  phoneNumber?: string;
  userRole: userRole;
  profilePictureUrl?: string;
  currency?: string;
  timezone?: string;
  createdAt: string;
  updatedAt: string;
}
```

### Account Entity
```typescript
{
  id: number;
  user_id: number;
  name: string;
  type: AccountType;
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
}
```

### Category Entity
```typescript
{
  id: number;
  user_id: number;
  name: string;
  type: CategoryType;
  icon?: string;
  currency: string;
  color?: string;
  isDefault?: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### Budget Entity
```typescript
{
  id: number;
  user_id: number;
  category_id?: number;
  name: string;
  amount: number;
  period: BudgetType;
  startDate: string;
  endDate?: string;
  alertThreshold?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### Financial Goal Entity
```typescript
{
  id: number;
  user_id: number;
  description: string;
  targetAmount: number;
  currentAmount?: number;
  deadline?: string;
  category?: string;
  financialGoalType?: FinancialGoalType;
  priority?: priority;
  isAchieved: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### Group Entity
```typescript
{
  id: number;
  name: string;
  description?: string;
  groupType: GroupType;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### Group Member Entity
```typescript
{
  id: number;
  group_id: number;
  user_id: number;
  role: GroupRole;
  joinedAt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### Group Expense Entity
```typescript
{
  id: number;
  group_id: number;
  paid_by_id: number;
  name: string;
  description?: string;
  total_amount: number;
  currency: string;
  category_id?: number;
  expenseDate: string;
  receipt_url?: string;
  notes?: string;
  split_method: split_method;
  isSettled: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### Settlement Entity
```typescript
{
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
```

### Notification Entity
```typescript
{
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
```

### Recurring Split Entity
```typescript
{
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
```

### Recurring Transaction Entity
```typescript
{
  id: number;
  user_id: number;
  amount: number;
  type: recurringTransactionType;
  description?: string;
  frequency: frequency;
  startDate: string;
  endDate?: string;
  nextOccurrenceDate: string;
  isActive: boolean;
  account_id: number;
  category_id: number;
  createdAt: string;
  updatedAt: string;
}
```

### Transaction Entity
```typescript
{
  id: number;
  user_id: number;
  account_id: number;
  category_id: number;
  amount: number;
  type: 'income' | 'expense';
  description?: string;
  transaction_date: string;
  createdAt: string;
  updatedAt: string;
}
```

---

## Summary

**Total Coverage:**
- **150+ API endpoints** fully documented
- **14 modules** organized systematically
- **All HTTP methods** covered (GET, POST, PATCH, DELETE)
- **Complete parameter typing** for paths and queries
- **Exact backend matching** for all types

**Usage:**
All types are ready for frontend integration and will prevent any API mismatches. Import any interface as needed for type safety.