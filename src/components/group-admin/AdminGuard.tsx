import React from 'react';
import { Loader2, Shield, AlertCircle } from 'lucide-react';
import { useCheckAdminStatusQuery } from '../../features/GroupMembers/GroupMembersApi';

interface AdminGuardProps {
  groupId: number;
  userId: number;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showLoading?: boolean;
}

export const AdminGuard: React.FC<AdminGuardProps> = ({ 
  groupId, 
  userId, 
  children, 
  fallback,
  showLoading = true
}) => {
  const { data: adminStatus, isLoading, error } = useCheckAdminStatusQuery({ groupId, userId });

  // Loading state
  if (isLoading) {
    return showLoading ? (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
          <span className="text-gray-600">Verifying permissions...</span>
        </div>
      </div>
    ) : null;
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-800 mb-2">Permission Check Failed</h3>
          <p className="text-red-700 mb-4">Unable to verify your admin status. Please try again.</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Access denied
  if (!adminStatus?.is_admin) {
    return fallback || (
      <div className="flex items-center justify-center py-12">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center max-w-md">
          <Shield className="w-12 h-12 text-amber-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-amber-800 mb-2">Admin Access Required</h3>
          <p className="text-amber-700 mb-4">
            You need administrator privileges to access this area. Please contact a group administrator.
          </p>
          <button
            onClick={() => window.history.back()}
            className="px-4 py-2 bg-amber-600 text-white rounded-lg font-medium hover:bg-amber-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Access granted - render children
  return <>{children}</>;
};

export default AdminGuard;