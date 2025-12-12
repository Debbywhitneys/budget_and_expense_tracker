import { useState } from 'react';
import { Mail, Eye, EyeOff } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setCredentials, clearError, logout } from '../../features/Auth/UserAuthslice';
import { useSigninMutation } from '../../features/Auth/loginApi';
import type { RootState } from '../../app/store';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({});

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, error: authError } = useSelector((state: RootState) => state.auth);
  
  const [signin, { isLoading }] = useSigninMutation();

  // Form validation function
  const validateForm = (): boolean => {
    const errors: { email?: string; password?: string } = {};

    // Email validation
    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Clear specific field error when user starts typing
  const clearFieldError = (field: 'email' | 'password') => {
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  // If user is already authenticated, show logout option
  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#ffffff' }}>
        <div className="w-full max-w-md text-center">
          <div 
            className="w-32 h-32 mx-auto mb-4 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #1E3A8A, #3b82f6)' }}
          >
            <span className="text-white font-bold text-2xl">BG</span>
          </div>
          <h2 className="text-3xl font-bold mb-4" style={{ color: '#1E3A8A' }}>
            You're Already Logged In
          </h2>
          <p className="text-gray-600 mb-6">
            Welcome back, {user.fullName || user.email}! You're currently signed in.
          </p>
          <div className="space-y-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105"
              style={{
                backgroundColor: '#3b82f6',
                color: '#ffffff'
              }}
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => {
                dispatch(logout());
                navigate('/');
              }}
              className="w-full py-3 rounded-lg font-medium transition-all duration-300 border"
              style={{
                backgroundColor: '#ffffff',
                color: '#dc2626',
                borderColor: '#dc2626'
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear any previous errors
    dispatch(clearError());
    setFormErrors({});
    
    // Validate form before submission
    if (!validateForm()) {
      return;
    }
    
    try {
      const result = await signin({ email: email.trim(), password }).unwrap();
      
      // Dispatch credentials to Redux store
      dispatch(setCredentials({
        user: result.user,
        token: result.accessToken,
        refreshToken: result.refreshToken,
      }));
      
      // Navigate to dashboard on success
      navigate('/dashboard');
    } catch (error) {
      console.error('Login failed:', error);
      // Error handling is managed by the auth slice and displayed below
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#ffffff' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div 
            className="w-32 h-32 mx-auto mb-4 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #1E3A8A, #3b82f6)' }}
          >
            <span className="text-white font-bold text-2xl">BG</span>
          </div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: '#1E3A8A' }}>
            Welcome Back
          </h2>
          <p className="text-gray-600">Sign in to your BudgetTracker account</p>
        </div>

        <div 
          className="rounded-2xl p-8 shadow-xl border"
          style={{ 
            backgroundColor: 'white', 
            borderColor: '#e5e7eb'
          }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label 
                className="block text-sm font-medium mb-2"
                style={{ color: '#1E3A8A' }}
              >
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
                  style={{
                    borderColor: '#d1d5db',
                    backgroundColor: '#ffffff',
                    color: '#1E3A8A',
                    '--tw-ring-color': '#3b82f6'
                  } as React.CSSProperties}
                  placeholder="Enter your email"
                  required
                />
                <Mail
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: '#6b7280' }}
                />
              </div>
              {formErrors.email && (
                <p className="mt-1 text-sm" style={{ color: '#dc2626' }}>
                  {formErrors.email}
                </p>
              )}
            </div>

            <div>
              <label 
                className="block text-sm font-medium mb-2"
                style={{ color: '#1E3A8A' }}
              >
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
                  style={{
                    borderColor: '#d1d5db',
                    backgroundColor: '#ffffff',
                    color: '#1E3A8A',
                    '--tw-ring-color': '#3b82f6'
                  } as React.CSSProperties}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" style={{ color: '#6b7280' }} />
                  ) : (
                    <Eye className="w-5 h-5" style={{ color: '#6b7280' }} />
                  )}
                </button>
              </div>
              {formErrors.password && (
                <p className="mt-1 text-sm" style={{ color: '#dc2626' }}>
                  {formErrors.password}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300"
                  style={{ accentColor: '#3b82f6' }}
                />
                <span style={{ color: '#1E3A8A' }}>Remember me</span>
              </label>
              <button 
                type="button" 
                className="hover:underline"
                style={{ color: '#3b82f6' }}
              >
                Forgot Password?
              </button>
            </div>

            {(authError || (isLoading === false && authError)) && (
              <div className="p-3 rounded-lg" style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca' }}>
                <p className="text-sm" style={{ color: '#dc2626' }}>
                  {typeof authError === 'string' ? authError : 'Login failed. Please check your credentials.'}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              style={{
                backgroundColor: '#3b82f6',
                color: '#ffffff'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#1E3A8A';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#3b82f6';
              }}
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>

            <div className="text-center pt-4">
              <span style={{ color: '#6b7280' }}>Don't have an account? </span>
              <Link
                to="/signup"
                className="font-medium hover:underline"
                style={{ color: '#3b82f6' }}
              >
                Create Account
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}