import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Users } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import { useGroupAdminStatus } from '../hooks/useGroupAdminStatus';
import GroupAdminContainer from '../types/group-admin/GroupAdminContainer';
// import AdminStatusDebug from './AdminStatusDebug';

interface DashboardRouterProps {
  children: React.ReactNode;
}

/**
 * Smart dashboard router that automatically redirects users to the appropriate dashboard
 * based on their group admin status after login.
 */
const DashboardRouter: React.FC<DashboardRouterProps> = ({ children }) => {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();
  const { isGroupAdmin, isLoading, hasChecked } = useGroupAdminStatus();

  useEffect(() => {
    // Only redirect after we've checked the user's group status
    if (hasChecked && isAuthenticated && user) {
      if (isGroupAdmin) {
        // User is admin of groups - redirect to group admin dashboard
        navigate('/group-admin', { replace: true });
      }
      // If not group admin, stay on current page (user dashboard)
      // The children will render the UserDashboardLayout
    }
  }, [hasChecked, isAuthenticated, user, isGroupAdmin, navigate]);

  // Show loading state while checking group admin status
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-blue-600" />
          </div>
          <div className="flex items-center justify-center gap-3 mb-4">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-lg font-medium text-gray-900">Loading your dashboard...</span>
          </div>
          <p className="text-gray-600">
            Checking your group permissions and preferences
          </p>
        </div>
      </div>
    );
  }

  // If user is group admin, don't render children (they'll be redirected)
  if (isGroupAdmin) {
    return (
      <GroupAdminContainer />
    );
  }

  // If user is not group admin, render the regular user dashboard
  return (
    <>{children}</>
  );
};

export default DashboardRouter;