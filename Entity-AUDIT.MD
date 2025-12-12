# ENTITY AUDIT REPORT

**Project**: Budget Expenses Tracker  
**Generated**: 2025-12-09  
**Purpose**: Frontend form validation and data submission requirements

---

## ENTITY ANALYSIS

### 1. Entity: User (src/users/entities/user.entity.ts)

#### NOT NULL Columns:
1. **user_id**: number | auto-increment (Primary Key)
2. **email**: string | unique, no default
3. **passwordHash**: string | no default
4. **fullName**: string | no default
5. **userRole**: enum | default: userRole.USER
6. **createdAt**: Date | auto-generated
7. **updatedAt**: Date | auto-generated

#### Optional Columns:
- **phoneNumber**: string | nullable: true
- **hashedRefreshedToken**: string | nullable: true
- **profilePictureUrl**: string | nullable: true
- **currency**: string | nullable: true
- **timezone**: string | nullable: true

#### Frontend Recommendations:
- Registration form MUST include: email, password, fullName, confirmPassword
- Login form MUST include: email, password
- Profile update CAN include: phoneNumber, currency, timezone, profilePictureUrl (optional)

---

### 2. Entity: Account (src/accounts/entities/account.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **user_id**: number | no default
3. **name**: string | no default
4. **type**: enum AccountType | no default
5. **currency**: string | no default
6. **initial_balance**: decimal | no default
7. **current_balance**: decimal | no default
8. **isActive**: boolean | default: 1
9. **createdAt**: Date | auto-generated
10. **updatedAt**: Date | auto-generated

#### Optional Columns:
- **institution_name**: string | nullable: true
- **account_number**: string | nullable: true
- **icon**: string | nullable: true
- **color**: string | nullable: true

#### Frontend Recommendations:
- Account creation form MUST include: name, type, currency, initial_balance
- Set current_balance equal to initial_balance on creation
- Optional fields: institution_name, account_number, icon, color

---

### 3. Entity: Budget (src/budgets/entities/budget.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **user_id**: number | no default
3. **name**: string | no default
4. **amount**: decimal | no default
5. **period**: enum BudgetType | no default
6. **startDate**: Date | no default
7. **isActive**: boolean | default: 1
8. **createdAt**: Date | auto-generated
9. **updatedAt**: Date | auto-generated

#### Optional Columns:
- **category_id**: bigint | nullable: true
- **endDate**: Date | nullable: true
- **alertThreshold**: decimal | nullable: true

#### Frontend Recommendations:
- Budget creation form MUST include: name, amount, period, startDate
- Optional: category_id, endDate, alertThreshold
- Set isActive to true by default

---

### 4. Entity: Category (src/categories/entities/category.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **user_id**: number | no default
3. **name**: string | no default
4. **type**: enum CategoryType | no default
5. **currency**: string | no default
6. **isActive**: boolean | default: 1
7. **createdAt**: Date | auto-generated
8. **updatedAt**: Date | auto-generated

#### Optional Columns:
- **icon**: string | nullable: true
- **color**: string | nullable: true
- **isDefault**: boolean | nullable: true

#### Frontend Recommendations:
- Category creation form MUST include: name, type, currency
- Optional: icon, color, isDefault
- Default isActive to true

---

### 5. Entity: Transaction (src/transactions/entities/transaction.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **user_id**: number | no default
3. **type**: enum TransactionType | no default
4. **amount**: decimal | no default
5. **createdAt**: Date | auto-generated
6. **updatedAt**: Date | auto-generated

#### Optional Columns:
- **account_id**: bigint | nullable: true
- **category_id**: bigint | nullable: true
- **description**: string | nullable: true
- **is_recurring**: boolean | nullable: true
- **location**: string | nullable: true
- **receipt_url**: string | nullable: true
- **tags**: string | nullable: true
- **notes**: text | nullable: true
- **startDate**: Date | nullable: true
- **endDate**: Date | nullable: true

#### Frontend Recommendations:
- Transaction creation form MUST include: type, amount
- Optional: account_id, category_id, description, is_recurring, location, receipt_url, tags, notes, startDate, endDate

---

### 6. Entity: Group (src/groups/entities/group.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **name**: string | no default
3. **groupType**: enum GroupType | no default ⚠️ **CRITICAL**
4. **isActive**: boolean | default: 1
5. **createdAt**: Date | auto-generated
6. **updatedAt**: Date | auto-generated

#### Optional Columns:
- **description**: string | nullable: true
- **imageUrl**: string | nullable: true

#### Frontend Recommendations:
- Group creation form MUST include: name, groupType
- Optional: description, imageUrl
- ⚠️ **CRITICAL ISSUE**: groupType has no default value and is NOT NULL - this will cause frontend errors if not provided

---

### 7. Entity: RecurringSplit (src/expense-splits/entities/expense-split.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **user_id**: number | no default
3. **amountOwed**: decimal | no default
4. **isSettled**: boolean | default: 0
5. **createdAt**: Date | auto-generated
6. **updatedAt**: Date | auto-generated

#### Optional Columns:
- **group_expense_id**: bigint | nullable: true
- **amountPaid**: decimal | nullable: true
- **settled_at**: Date | nullable: true

#### Frontend Recommendations:
- Split creation MUST include: user_id, amountOwed
- Optional: group_expense_id, amountPaid, settled_at
- Default isSettled to false

---

### 8. Entity: FinancialGoal (src/financial-goals/entities/financial-goal.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **user_id**: number | no default
3. **description**: string | no default
4. **targetAmount**: decimal | no default
5. **isAchieved**: boolean | default: 0
6. **createdAt**: Date | auto-generated
7. **updatedAt**: Date | auto-generated

#### Optional Columns:
- **currentAmount**: decimal | nullable: true
- **deadline**: Date | nullable: true
- **category**: string | nullable: true
- **financialGoalType**: enum FinancialGoalType | nullable: true
- **priority**: enum priority | nullable: true

#### Frontend Recommendations:
- Goal creation form MUST include: description, targetAmount
- Optional: currentAmount, deadline, category, financialGoalType, priority
- Default isAchieved to false

---

### 9. Entity: GroupExpense (src/groups-expenses/entities/groups-expense.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **group_id**: bigint | no default
3. **paid_by_id**: number | no default
4. **name**: string | no default
5. **total_amount**: decimal | no default
6. **currency**: string | no default
7. **expenseDate**: Date | no default
8. **split_method**: enum split_method | no default ⚠️ **CRITICAL**
9. **isSettled**: boolean | default: 0
10. **createdAt**: Date | auto-generated
11. **updatedAt**: Date | auto-generated

#### Optional Columns:
- **description**: string | nullable: true
- **category_id**: bigint | nullable: true
- **receipt_url**: string | nullable: true
- **notes**: string | nullable: true

#### Frontend Recommendations:
- Group expense creation form MUST include: group_id, paid_by_id, name, total_amount, currency, expenseDate, split_method
- Optional: description, category_id, receipt_url, notes
- ⚠️ **CRITICAL ISSUE**: split_method has no default value and is NOT NULL

---

### 10. Entity: GroupMember (src/groups-members/entities/groups-member.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **group_id**: bigint | no default
3. **user_id**: number | no default
4. **role**: enum role | default: 'member'
5. **joinedAt**: Date | no default
6. **isActive**: boolean | default: 1
7. **createdAt**: Date | auto-generated
8. **updatedAt**: Date | auto-generated

#### Optional Columns:
None

#### Frontend Recommendations:
- Member addition form MUST include: group_id, user_id, role, joinedAt
- Default role to 'member', isActive to true
- joinedAt should default to current date/time

---

### 11. Entity: Notification (src/notifications/entities/notification.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **user_id**: bigint | no default
3. **isRead**: boolean | default: 0
4. **createdAt**: Date | auto-generated

#### Optional Columns:
- **type**: enum NotificationType | nullable: true
- **message**: string | nullable: true
- **title**: string | nullable: true
- **action_url**: string | nullable: true
- **readAt**: Date | nullable: true

#### Frontend Recommendations:
- Notification creation MUST include: user_id
- Optional: type, message, title, action_url
- Default isRead to false

---

### 12. Entity: RecurringTransaction (src/recurring-transactions/entities/recurring-transaction.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **user_id**: bigint | no default
3. **amount**: decimal | no default
4. **type**: enum recurringTransactionType | no default
5. **frequency**: enum frequency | no default
6. **startDate**: Date | no default
7. **nextOccurrenceDate**: Date | no default
8. **account_id**: bigint | no default
9. **category_id**: bigint | no default
10. **createdAt**: Date | auto-generated
11. **updatedAt**: Date | auto-generated

#### Optional Columns:
- **description**: string | nullable: true
- **endDate**: Date | nullable: true
- **isActive**: boolean | default: 1

#### Frontend Recommendations:
- Recurring transaction creation MUST include: user_id, amount, type, frequency, startDate, nextOccurrenceDate, account_id, category_id
- Optional: description, endDate
- Default isActive to true

---

### 13. Entity: Settlement (src/settlements/entities/settlement.entity.ts)

#### NOT NULL Columns:
1. **id**: number | auto-increment (Primary Key)
2. **group_id**: bigint | no default
3. **payer_id**: number | no default
4. **amount**: decimal | no default
5. **date**: Date | no default
6. **createdAt**: Date | auto-generated
7. **updatedAt**: Date | auto-generated

#### Optional Columns:
- **paymentMethod**: string | nullable: true
- **referenceNumber**: string | nullable: true
- **notes**: string | nullable: true

#### Frontend Recommendations:
- Settlement creation form MUST include: group_id, payer_id, amount, date
- Optional: paymentMethod, referenceNumber, notes

---

## CRITICAL FINDINGS

### 🚨 **HIGH PRIORITY - IMMEDIATE ACTION REQUIRED**

1. **Group.groupType**: varchar | NOT NULL, no default → Currently causing errors in frontend
2. **GroupExpense.split_method**: enum | NOT NULL, no default → Currently causing errors in frontend

### ⚠️ **MEDIUM PRIORITY - RECOMMENDED FIXES**

3. **Account.current_balance**: decimal | NOT NULL, no default → Should be set equal to initial_balance on creation
4. **Budget.startDate**: Date | NOT NULL, no default → Needs default or frontend validation
5. **Transaction.amount**: decimal | NOT NULL, no default → Requires validation for positive values
6. **GroupMember.joinedAt**: Date | NOT NULL, no default → Should default to current date

### 📋 **LOW PRIORITY - ENHANCEMENTS**

7. **User.userRole**: enum | default: USER → Consider setting explicit defaults
8. **FinancialGoal.targetAmount**: decimal | NOT NULL, no default → Add minimum validation
9. **Category.currency**: string | NOT NULL, no default → Could default to user's currency
10. **Account.currency**: string | NOT NULL, no default → Could default to user's currency

---

## FRONTEND IMPLEMENTATION RECOMMENDATIONS

### 1. Form Validation Priorities

**CRITICAL - Must implement immediately:**
- Group creation: Always include groupType dropdown with all enum values
- Group expense creation: Always include split_method dropdown
- Set default values for dates (startDate, expenseDate, etc.)

**HIGH PRIORITY:**
- All currency fields must be provided
- All amount fields must be validated for positive numbers
- All enum fields must have dropdown/select inputs
- Required field validation for all NOT NULL columns

### 2. Default Value Strategies

```javascript
// Recommended defaults for entities without database defaults
const defaults = {
  isActive: true,
  isSettled: false,
  isAchieved: false,
  isRead: false,
  userRole: 'user',
  role: 'member',
  currency: 'USD', // or user's preferred currency
  joinedAt: new Date(),
  startDate: new Date(),
  nextOccurrenceDate: new Date(),
  expenseDate: new Date(),
  date: new Date()
};
```

### 3. Form Structure Recommendations

**Registration/Login Forms:**
- Registration: email, password, fullName, confirmPassword (all required)
- Login: email, password (both required)

**Account Management:**
- Create Account: name, type, currency, initial_balance (all required)
- Update Account: All fields optional except those being changed

**Budget Management:**
- Create Budget: name, amount, period, startDate (all required)
- Optional: endDate, alertThreshold, category_id

**Group Management:**
- Create Group: name, groupType (both required) ⚠️ CRITICAL
- Add Member: group_id, user_id, role (role defaults to 'member')

**Transaction Management:**
- Create Transaction: type, amount (both required)
- Optional: account_id, category_id, description, etc.

**Settlement Management:**
- Create Settlement: group_id, payer_id, amount, date (all required)

### 4. API Integration

Ensure all API calls include:
- Proper error handling for missing required fields
- Validation feedback for form fields
- Loading states during submission
- Success/error messaging

### 5. Data Type Validation

- **Decimals**: Use proper decimal parsing (avoid floating-point issues)
- **Dates**: Use proper date formatting and timezone handling
- **Enums**: Always provide dropdown options from backend enums
- **Booleans**: Use proper checkbox inputs for boolean fields
- **Numbers**: Validate ranges and positive values where appropriate

---

## ACTION ITEMS FOR FRONTEND

### Immediate (This Week)
1. **Fix Group Creation**: Add required groupType dropdown
2. **Fix Group Expense Creation**: Add required split_method dropdown
3. **Add Required Field Validation**: For all NOT NULL columns identified

### Short Term (Next Sprint)
1. **Implement Default Values**: For dates and boolean fields
2. **Add Currency Handling**: Proper currency selection and formatting
3. **Enhanced Form Validation**: Real-time validation feedback

### Long Term (Future Releases)
1. **User Experience**: Loading states, better error messages
2. **Accessibility**: Proper form labels and ARIA attributes
3. **Performance**: Optimized form submissions and validation

---

**Report Generated**: 2025-12-09  
**Total Entities Scanned**: 13 