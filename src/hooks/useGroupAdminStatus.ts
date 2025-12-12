import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';

/**
 * Hook to check if the current user has group admin privileges
 * Returns loading state and admin status
 */
export const useGroupAdminStatus = () => {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [isGroupAdmin, setIsGroupAdmin] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasChecked, setHasChecked] = useState<boolean>(false);

  useEffect(() => {
    const checkGroupAdminStatus = async () => {
      // If user is not authenticated, immediately stop loading
      if (!isAuthenticated || !user) {
        setIsLoading(false);
        setHasChecked(true);
        setIsGroupAdmin(false);
        return;
      }

      try {
        setIsLoading(true);
        
        // TODO: Replace with actual API call to check group admin status
        // For now, we'll implement a simple mock check
        // In a real implementation, this would call an API endpoint like:
        // GET /api/users/{userId}/group-admin-status
        
        // Mock implementation: Check if user has admin role or specific permissions
        const isAdmin = user.role === 'admin' || 
                       user.user_type === 'group_admin' ||
                       (user.permissions && user.permissions.includes('group_admin'));
        
        setIsGroupAdmin(isAdmin);
      } catch (error) {
        console.error('Error checking group admin status:', error);
        setIsGroupAdmin(false);
      } finally {
        setIsLoading(false);
        setHasChecked(true);
      }
    };

    checkGroupAdminStatus();
  }, [isAuthenticated, user]);

  return {
    isGroupAdmin,
    isLoading,
    hasChecked
  };
};

export default useGroupAdminStatus;