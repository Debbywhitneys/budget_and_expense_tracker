import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Toaster } from 'sonner';
import type { RootState } from './app/store';
import LandingPage from './pages/landing/LandingPage';
import Login from './pages/auth/Login';
import SignUp from './pages/auth/SignUp';
import UserDashboardLayout from './layouts/UserDashboardLayout';
import GroupAdminContainer from './types/group-admin/GroupAdminContainer';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import DashboardRouter from './components/DashboardRouter';
import Home from './pages/user/Home';
import Accounts from './pages/user/Accounts';
import Transactions from './pages/user/Transactions';
import Budgets from './pages/user/Budgets';
import BudgetDetail from './pages/user/BudgetDetail';
import Categories from './pages/user/Categories';
import MyGroups from './pages/user/MyGroups';
import Analytics from './pages/user/Analytics';
import Settings from './pages/user/Settings';
import FinancialGoals from './pages/user/FinancialGoals';
import Notifications from './pages/user/Notifications';
import GroupAdminDashboardLayout from './layouts/GroupAdminDashboardLayout';
import SystemAdminDashboardLayout from './layouts/SystemAdminDashboardLayout';

function App() {
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <ErrorBoundary>
      <>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Auth routes - allow access even if logged in (for logout purposes) */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          
          
          {/* Protected user dashboard routes with automatic group admin redirection */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardRouter>
                <UserDashboardLayout />
              </DashboardRouter>
            </ProtectedRoute>
          }>
            <Route index element={<Home />} />
            <Route path="accounts" element={<Accounts />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="budgets" element={<Budgets />} />
            <Route path="budgets/:budgetId" element={<BudgetDetail />} />
            <Route path="categories" element={<Categories />} />
            <Route path="groups" element={<MyGroups />} />
            <Route path="goals" element={<FinancialGoals />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Protected group admin dashboard routes */}
          <Route path="/group-admin" element={
            <ProtectedRoute>
              <GroupAdminContainer />
            </ProtectedRoute>
          } />
          <Route path="/group-admin/:page" element={
            <ProtectedRoute>
              <GroupAdminContainer />
            </ProtectedRoute>
          } />

          {/* Protected group-specific routes */}
          <Route path="/groups/:groupId" element={
            <ProtectedRoute>
              <DashboardRouter>
                <UserDashboardLayout />
              </DashboardRouter>
            </ProtectedRoute>
          } />
          <Route path="/groups/:groupId/admin" element={
            <ProtectedRoute>
              <GroupAdminContainer />
            </ProtectedRoute>
          } />
          
          {/* Redirect root to appropriate page based on user group admin status */}
          <Route path="/home" element={
            <Navigate to={
              user ? "/dashboard" : "/"
            } replace />
          } />
          
          {/* 404 fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
        {/* Toast notifications */}
        <Toaster
          position="top-right"
          richColors
          closeButton
          expand={false}
          visibleToasts={5}
        />
      </>
    </ErrorBoundary>
  );
}

export default App;
