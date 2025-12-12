# Budget & Expenses Tracker API Documentation

**Version**: 1.0  
**Base URL**: http://localhost:3002  
**Format**: OpenAPI 3.0

## ⚠️ IMPORTANT: Transaction Endpoints Status

**Frontend Status**: Updated to handle read-only mode gracefully with appropriate user messaging.

## Authentication
# Budget & Expenses Tracker API Documentation

**Version**: 1.0  
**Base URL**: http://localhost:3002  
**Format**: OpenAPI 3.0

## Authentication
The API uses token-based authentication. Include the access token in the Authorization header.

## Available Endpoints

### Accounts
- `POST /accounts` - Create account
- `GET /accounts` - Get all accounts
- `GET /accounts/{id}` - Get account by ID
- `PATCH /accounts/{id}` - Update account
- `DELETE /accounts/{id}` - Delete account
- `PATCH /accounts/{id}/adjust-balance` - Adjust account balance
- `PATCH /accounts/{id}/archive` - Archive account
- `GET /accounts/total-balance` - Get total balance across all accounts

### Auth
- `POST /auth/signin` - Authenticate user and get access token
- `POST /auth/signup` - Register a new user

### Budgets
- `POST /budgets` - Create budget
- `GET /budgets` - Get all budgets
- `GET /budgets/{id}` - Get budget by ID
- `PATCH /budgets/{id}` - Update budget
- `DELETE /budgets/{id}` - Delete budget
- `POST /budgets/rollover` - Rollover budget
- `GET /budgets/vs-actual` - Budget vs actual comparison

### Categories
- `POST /categories` - Create category
- `GET /categories` - Get all categories
- `GET /categories/{id}` - Get category by ID
- `PATCH /categories/{id}` - Update category
- `DELETE /categories/{id}` - Delete category
- `PATCH /categories/{id}/deactivate` - Deactivate category
- `GET /categories/expense` - Get expense categories
- `GET /categories/income` - Get income categories

### Expense Splits
- `GET /splits/{id}` - Get split by ID
- `PATCH /splits/{id}/partial-payment` - Make partial payment
- `PATCH /splits/{id}/settle` - Settle split
- `GET /splits/expense/{expenseId}` - Get splits for expense
- `GET /splits/user/{userId}/balance` - Get user balance
- `GET /splits/user/{userId}/unsettled` - Get unsettled splits

### Financial Goals
- `POST /financial-goals` - Create financial goal
- `GET /financial-goals` - Get all financial goals
- `GET /financial-goals/{id}` - Get financial goal by ID
- `PATCH /financial-goals/{id}` - Update financial goal
- `DELETE /financial-goals/{id}` - Delete financial goal
- `PATCH /financial-goals/{id}/allocate` - Allocate to goal
- `GET /financial-goals/statistics` - Get goal statistics

### Group Expenses
- `POST /groups/{groupId}/expenses` - Create group expense
- `GET /groups/{groupId}/expenses` - Get group expenses
- `GET /groups/{groupId}/expenses/{id}` - Get group expense by ID
- `PATCH /groups/{groupId}/expenses/{id}` - Update group expense
- `DELETE /groups/{groupId}/expenses/{id}` - Delete group expense
- `GET /groups/{groupId}/expenses/export` - Export group expenses
- `GET /groups/{groupId}/expenses/user/{userId}` - Get user's group expenses

### Group Members
- `GET /groups/{groupId}/is-admin/{userId}` - Check if user is admin
- `GET /groups/{groupId}/is-member/{userId}` - Check if user is member
- `DELETE /groups/{groupId}/leave` - Leave group
- `POST /groups/{groupId}/members` - Add group member
- `GET /groups/{groupId}/members` - Get group members
- `DELETE /groups/{groupId}/members/{memberId}` - Remove member
- `PATCH /groups/{groupId}/members/{memberId}/role` - Update member role
- `GET /groups/user/{userId}` - Get user's groups

### Groups
- `POST /groups` - Create group
- `GET /groups` - Get all groups
- `GET /groups/{id}` - Get group by ID
- `PATCH /groups/{id}` - Update group
- `DELETE /groups/{id}` - Delete group
- `GET /groups/{id}/balances` - Get group balances

### Notifications
- `GET /notifications` - Get notifications
- `DELETE /notifications/{id}` - Delete notification
- `PATCH /notifications/{id}/read` - Mark notification as read
- `PATCH /notifications/read-all` - Mark all notifications as read
- `GET /notifications/unread-count` - Get unread count

### Recurring Transactions
- `POST /recurring-transactions` - Create recurring transaction
- `GET /recurring-transactions` - Get recurring transactions
- `PATCH /recurring-transactions/{id}/skip` - Skip recurring transaction
- `GET /recurring-transactions/upcoming` - Get upcoming recurring transactions

### Settlements
- `POST /settlements` - Create settlement
- `PATCH /settlements/{id}` - Update settlement
- `DELETE /settlements/{id}` - Delete settlement
- `GET /settlements/group/{groupId}` - Get group settlements
- `GET /settlements/history` - Get settlement history
- `GET /settlements/user/{userId}/group/{groupId}` - Get user settlements for group

### Transactions & Analytics (Key for Frontend)
- `GET /analytics/cash-flow` - Get cash flow analysis
- `GET /analytics/dashboard-summary/{userId}` - Get dashboard summary ⭐
- `GET /analytics/income-expense-trends` - Get income vs expense trends
- `GET /analytics/list` - Get recent transactions list ⭐
- `GET /analytics/monthly-comparison/{userId}/{year}` - Get monthly comparison
- `GET /analytics/net-worth/{userId}` - Get net worth calculation
- `GET /analytics/spending-by-category` - Get spending by category

### Users
- `POST /users` - Create new user
- `GET /users` - Get all users
- `GET /users/{id}` - Get user by ID
- `PATCH /users/{id}` - Update user by ID
- `DELETE /users/{id}` - Delete user by ID

## Key Endpoints for Dashboard Implementation

Based on our frontend fixes, these are the critical endpoints:

1. **`GET /analytics/list`** - Used for recent transactions (implemented in TransactionsApi.ts)
2. **`GET /analytics/dashboard-summary/{userId}`** - Used for dashboard stats (implemented in Home.tsx)
3. **`GET /analytics/spending-by-category`** - Used for spending charts
4. **`GET /analytics/income-expense-trends`** - Used for trend analysis
5. **`GET /accounts`** - Used for account data
6. **`GET /categories`** - Used for category data
7. **`GET /budgets`** - Used for budget data

## Frontend Integration Status

✅ **All critical endpoints implemented and working**  
✅ **API endpoints match backend implementation**  
✅ **Dashboard ready for testing with real user data**