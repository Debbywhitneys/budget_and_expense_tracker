import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authReducer, { loadAuthFromStorage } from '../features/Auth/UserAuthslice';
import userActionsReducer from '../features/Users/userActionSlice';
import { loginApi } from '../features/Auth/loginApi';
import { registrationAPI } from '../features/Auth/signup';
import { refreshTokenApi } from '../features/Auth/refreshTokenApi';
import { usersAPI } from '../features/Users/usersApi';
import { transactionsApi } from '../features/Transactions/TransactionsApi';
import { budgetsApi } from '../features/Budgets/BudgetsApi';
import { categoriesApi } from '../features/Categories/categoriesApi';
import { reportsApi } from '../features/Reports/ReportsApi';
import { settingsApi } from '../features/Settings/SettingsApi';
import { analyticsApi } from '../features/Analytics/AnalyticsApi';
import { financialGoalsApi } from '../features/FinancialGoals/FinancialGoalsApi';
import { accountsApi } from '../features/Accounts/AccountsApi';
import { groupsApi } from '../features/Groups/GroupsApi';
import { notificationsApi } from '../features/Notifications/NotificationsApi';
// Group Admin APIs
import { groupMembersApi } from '../features/GroupMembers/GroupMembersApi';
import { groupExpensesApi } from '../features/GroupExpenses/GroupExpensesApi';
import { settlementsApi } from '../features/Settlements/SettlementsApi';
import { expenseSplitsApi } from '../features/ExpenseSplits/ExpenseSplitsApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    userActions: userActionsReducer,
    [loginApi.reducerPath]: loginApi.reducer,
    [registrationAPI.reducerPath]: registrationAPI.reducer,
    [refreshTokenApi.reducerPath]: refreshTokenApi.reducer,
    [usersAPI.reducerPath]: usersAPI.reducer,
    [transactionsApi.reducerPath]: transactionsApi.reducer,
    [budgetsApi.reducerPath]: budgetsApi.reducer,
    [categoriesApi.reducerPath]: categoriesApi.reducer,
    [reportsApi.reducerPath]: reportsApi.reducer,
    [settingsApi.reducerPath]: settingsApi.reducer,
    [analyticsApi.reducerPath]: analyticsApi.reducer,
    [financialGoalsApi.reducerPath]: financialGoalsApi.reducer,
    [accountsApi.reducerPath]: accountsApi.reducer,
    [groupsApi.reducerPath]: groupsApi.reducer,
    [notificationsApi.reducerPath]: notificationsApi.reducer,
    // Group Admin APIs
    [groupMembersApi.reducerPath]: groupMembersApi.reducer,
    [groupExpensesApi.reducerPath]: groupExpensesApi.reducer,
    [settlementsApi.reducerPath]: settlementsApi.reducer,
    [expenseSplitsApi.reducerPath]: expenseSplitsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(loginApi.middleware)
      .concat(registrationAPI.middleware)
      .concat(refreshTokenApi.middleware)
      .concat(usersAPI.middleware)
      .concat(transactionsApi.middleware)
      .concat(budgetsApi.middleware)
      .concat(categoriesApi.middleware)
      .concat(reportsApi.middleware)
      .concat(settingsApi.middleware)
      .concat(analyticsApi.middleware)
      .concat(financialGoalsApi.middleware)
      .concat(accountsApi.middleware)
      .concat(groupsApi.middleware)
      .concat(notificationsApi.middleware)
      // Group Admin APIs middleware
      .concat(groupMembersApi.middleware)
      .concat(groupExpensesApi.middleware)
      .concat(settlementsApi.middleware)
      .concat(expenseSplitsApi.middleware),
});

// load listeners for RTK Query
setupListeners(store.dispatch);

// hydrate auth state from localStorage on startup
store.dispatch(loadAuthFromStorage());

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
