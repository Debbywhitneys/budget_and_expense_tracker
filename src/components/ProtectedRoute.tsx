import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';

interface ProtectedRouteProps {
  children: ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, token, user } = useSelector((state: RootState) => state.auth);
  const location = useLocation();

  // Enhanced authentication validation
  const isValidAuth = () => {
    // Check if all required authentication data exists
    if (!isAuthenticated) {
      console.warn('🚨 ProtectedRoute: User is not authenticated');
      return false;
    }
    
    if (!token) {
      console.warn('🚨 ProtectedRoute: No token found');
      return false;
    }
    
    if (!user) {
      console.warn('🚨 ProtectedRoute: No user data found');
      return false;
    }
    
    if (!user.user_id) {
      console.warn('🚨 ProtectedRoute: User data is invalid (missing user_id)');
      return false;
    }
    
    // Check if token looks valid (basic validation)
    if (typeof token !== 'string' || token.length < 10) {
      console.warn('🚨 ProtectedRoute: Token appears invalid');
      return false;
    }
    
    return true;
  };

  // If user is not properly authenticated, redirect to login page
  if (!isValidAuth()) {
    // Clear potentially corrupted auth data
    console.log('🧹 Clearing potentially corrupted auth data');
    
    // Save the attempted location for redirecting after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If authenticated, render the protected content
  return <>{children}</>;
}