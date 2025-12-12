import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ApiErrorBoundaryProps {
  error: unknown;
  onRetry?: () => void;
  title?: string;
  message?: string;
  showTroubleshooting?: boolean;
}

export const ApiErrorBoundary: React.FC<ApiErrorBoundaryProps> = ({
  error,
  onRetry,
  title = "Something went wrong",
  message,
  showTroubleshooting = true
}) => {
  const getErrorMessage = (error: unknown): string => {
    if (message) return message;
    if (typeof error === 'object' && error !== null) {
      const err = error as any;
      if (err.data?.message) return err.data.message;
      if (err.error) return err.error;
      if (err.message) return err.message;
    }
    return 'An unexpected error occurred. Please try again.';
  };

  const isNetworkError = (error as any)?.status === 'network-error' || (error as any)?.code === 'ERR_NETWORK';

  return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
      <AlertTriangle className="w-12 h-12 text-red-600 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-red-800 mb-2">{title}</h3>
      <p className="text-red-700 mb-4">{getErrorMessage(error)}</p>
      
      {isNetworkError && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
          <p className="text-yellow-800 text-sm">
            💡 <strong>Tip:</strong> This looks like a connection issue. Make sure your backend server is running on port 3002.
          </p>
        </div>
      )}
      
      {onRetry && (
        <button 
          onClick={onRetry}
          className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 mx-auto mb-4"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry</span>
        </button>
      )}
      
      {showTroubleshooting && (
        <div className="text-sm text-red-600 text-left">
          <p className="font-medium mb-2">Troubleshooting steps:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Check if backend server is running on port 3002</li>
            <li>Verify your internet connection</li>
            <li>Try refreshing the page</li>
            {isNetworkError && <li>Ensure backend server is accessible at http://localhost:3002</li>}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ApiErrorBoundary;