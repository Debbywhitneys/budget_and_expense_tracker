import { Routes, Route } from 'react-router-dom';
import Login from './pages/auth/Login';
import SignUp from './pages/auth/SignUp';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './components/dashboard/landingPage';
import DashboardLayout from './components/dashboard/DashboardLayout';
import DashboardHome from './components/dashboard/DashboardHome';

export default function App() {
  return (
      <Routes>
        <Route path="/" element={<LandingPage/>} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="transactions" element={<div className="p-6">Transactions Page - Coming Soon</div>} />
          <Route path="analytics" element={<div className="p-6">Analytics Page - Coming Soon</div>} />
          <Route path="budgets" element={<div className="p-6">Budgets Page - Coming Soon</div>} />
          <Route path="goals" element={<div className="p-6">Goals Page - Coming Soon</div>} />
          <Route path="profile" element={<div className="p-6">Profile Page - Coming Soon</div>} />
          <Route path="settings" element={<div className="p-6">Settings Page - Coming Soon</div>} />
        </Route>
      </Routes>
  );
}

