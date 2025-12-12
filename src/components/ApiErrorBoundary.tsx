import React from 'react';
import { AlertCircle, RefreshCw, Wifi, Server } from 'lucide-react';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import ErrorBoundary from './ErrorBoundary';

interface ApiErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onRetry?: () => void;
}

export function ApiErrorBoundary({
  children,
  fallback,
  onRetry
}: ApiErrorBoundaryProps) {
  return (
    <ErrorBoundary
      fallback={fallback || <ApiErrorFallback onRetry={onRetry} />}
      showRetry={false}
      showHome={false}
    >
      {children}
    </ErrorBoundary>
  );
}

interface ApiErrorFallbackProps {
  error?: Error | FetchBaseQueryError;
  onRetry?: () => void;
}

export function ApiErrorFallback({ error, onRetry }: ApiErrorFallbackProps) {
  const getErrorType = (error: Error | FetchBaseQueryError) => {
    if ('status' in error) {
      const status = error.status as number;
      if (status === 401) return { type: 'auth', icon: AlertCircle, color: 'text-red-600' };
      if (status === 403) return { type: 'forbidden', icon: AlertCircle, color: 'text-orange-600' };
      if (status === 404) return { type: 'not-found', icon: Server, color: 'text-gray-600' };
      if (status >= 500) return { type: 'server', icon: Server, color: 'text-red-600' };
      if (status === 0) return { type: 'network', icon: Wifi, color: 'text-orange-600' };
    }
    return { type: 'unknown', icon: AlertCircle, color: 'text-red-600' };
  };

  const errorInfo = getErrorType(error as Error | FetchBaseQueryError);
  const Icon = errorInfo.icon;

  const getErrorMessage = () => {
    if (!error) return 'An unknown error occurred';
    
    if ('status' in error && error.data) {
      const data = error.data as { message?: string };
      return data.message || 'An API error occurred';
    }
    
    if (error instanceof Error) {
      return error.message;
    }
    
    return 'An unknown error occurred';
  };

  const getErrorTitle = () => {
    switch (errorInfo.type) {
      case 'auth':
        return 'Authentication Required';
      case 'forbidden':
        return 'Access Denied';
      case 'not-found':
        return 'Resource Not Found';
      case 'server':
        return 'Server Error';
      case 'network':
        return 'Network Error';
      default:
        return 'Something went wrong';
    }
  };

  const getErrorDescription = () => {
    switch (errorInfo.type) {
      case 'auth':
        return 'Please log in again to continue.';
      case 'forbidden':
        return 'You don\'t have permission to access this resource.';
      case 'not-found':
        return 'The requested resource could not be found.';
      case 'server':
        return 'There was a problem with our servers. Please try again later.';
      case 'network':
        return 'Please check your internet connection and try again.';
      default:
        return 'An unexpected error occurred while processing your request.';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-start space-x-4">
        <div className={`w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-5 h-5 ${errorInfo.color}`} />
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            {getErrorTitle()}
          </h3>
          
          <p className="text-gray-600 mb-4">
            {getErrorDescription()}
          </p>
          
          <div className="text-sm text-gray-500 mb-4">
            {getErrorMessage()}
          </div>

          <div className="flex items-center space-x-3">
            {onRetry && (
              <button
                onClick={onRetry}
                className="flex items-center space-x-2 px-3 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Try Again</span>
              </button>
            )}
            
            <button
              onClick={() => window.location.reload()}
              className="px-3 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ApiErrorBoundary;