// import { useState } from 'react';
// import { Mail, User, Eye, EyeOff } from 'lucide-react';
// import { useNavigate, Link } from 'react-router-dom';
// import { useDispatch, useSelector } from 'react-redux';
// import { clearError, logout } from '../../features/Auth/UserAuthslice';
// import { useSignupMutation } from '../../features/Auth/signup';
// import type { RootState } from '../../app/store';

// export default function SignUp() {
//   const [formData, setFormData] = useState({
//     fullName: '',
//     email: '',
//     password: '',
//     confirmPassword: '',
//     username: '',

//   });
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [agreeToTerms, setAgreeToTerms] = useState(false);

//   const navigate = useNavigate();
//   const dispatch = useDispatch();
//   const { user, error: authError } = useSelector((state: RootState) => state.auth);
   
//   const [signup, { isLoading }] = useSignupMutation();

//   // If user is already authenticated, show logout option
//   if (user) {
//     return (
//       <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#ffffff' }}>
//         <div className="w-full max-w-md text-center">
//           <div 
//             className="w-32 h-32 mx-auto mb-4 rounded-2xl flex items-center justify-center"
//             style={{ background: 'linear-gradient(135deg, #1E3A8A, #3b82f6)' }}
//           >
//             <span className="text-white font-bold text-2xl">BG</span>
//           </div>
//           <h2 className="text-3xl font-bold mb-4" style={{ color: '#1E3A8A' }}>
//             You're Already Logged In
//           </h2>
//           <p className="text-gray-600 mb-6">
//             Welcome, {user.fullName || user.email}! You're currently signed in.
//           </p>
//           <div className="space-y-4">
//             <button
//               onClick={() => navigate('/dashboard')}
//               className="w-full py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105"
//               style={{
//                 backgroundColor: '#3b82f6',
//                 color: '#ffffff'
//               }}
//             >
//               Go to Dashboard
//             </button>
//             <button
//               onClick={() => {
//                 dispatch(logout());
//                 navigate('/');
//               }}
//               className="w-full py-3 rounded-lg font-medium transition-all duration-300 border"
//               style={{
//                 backgroundColor: '#ffffff',
//                 color: '#dc2626',
//                 borderColor: '#dc2626'
//               }}
//             >
//               Sign Out
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
    
//     // Clear any previous errors
//     dispatch(clearError());
    
//     // Validation
//     if (!agreeToTerms) {
//       return;
//     }
    
//     if (formData.password !== formData.confirmPassword) {
//       return;
//     }
    
//     if (formData.password.length < 6) {
//       return;
//     }
    
//     try {
//       await signup({
//         fullName: formData.fullName,
//         email: formData.email,
//         password: formData.password,
//       }).unwrap();
      
//       // Show success message and redirect to login
//       alert('Account created successfully! Please log in with your credentials.');
      
//       // Reset form
//       setFormData({
//         fullName: '',
//         email: '',
//         password: '',
//         confirmPassword: '',
//         username: '',
//       });
      
//       // Navigate to login page
//       navigate('/login');
//     } catch (error) {
//       console.error('Signup failed:', error);
//     }
//   };

//   const handleInputChange = (field: string, value: string) => {
//     setFormData(prev => ({ ...prev, [field]: value }));
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#ffffff' }}>
//       <div className="w-full max-w-md">
//         <div className="text-center mb-8">
//           <div 
//             className="w-32 h-32 mx-auto mb-4 rounded-2xl flex items-center justify-center"
//             style={{ background: 'linear-gradient(135deg, #1E3A8A, #3b82f6)' }}
//           >
//             <span className="text-white font-bold text-2xl">BG</span>
//           </div>
//           <h2 className="text-3xl font-bold mb-2" style={{ color: '#1E3A8A' }}>
//             Create Account
//           </h2>
//           <p className="text-gray-600">Join BudgetTracker and start managing your finances</p>
//         </div>

//         <div 
//           className="rounded-2xl p-8 shadow-xl border"
//           style={{ 
//             backgroundColor: 'white',
//             borderColor: '#e5e7eb'
//           }}
//         >
//           <form onSubmit={handleSubmit} className="space-y-5">
//             <div>
//               <label 
//                 className="block text-sm font-medium mb-2"
//                 style={{ color: '#1E3A8A' }}
//               >
//                 Full Name
//               </label>
//               <div className="relative">
//                 <input
//                   type="text"
//                   value={formData.fullName}
//                   onChange={(e) => handleInputChange('fullName', e.target.value)}
//                   className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
//                   style={{
//                     borderColor: '#d1d5db',
//                     backgroundColor: '#ffffff',
//                     color: '#1E3A8A',
//                     '--tw-ring-color': '#3b82f6'
//                   } as React.CSSProperties}
//                   placeholder="Enter your full name"
//                   required
//                 />
//                 <User 
//                   className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5" 
//                   style={{ color: '#6b7280' }}
//                 />
//               </div>
//             </div>

//             <div>
//               <label 
//                 className="block text-sm font-medium mb-2"
//                 style={{ color: '#1E3A8A' }}
//               >
//                 Username
//               </label>
//               <div className="relative">
//                 <input
//                   type="text"
//                   value={formData.username}
//                   onChange={(e) => handleInputChange('username', e.target.value)}
//                   className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
//                   style={{
//                     borderColor: '#d1d5db',
//                     backgroundColor: '#ffffff',
//                     color: '#1E3A8A',
//                     '--tw-ring-color': '#3b82f6'
//                   } as React.CSSProperties}
//                   placeholder="Choose a username"
//                   required
//                 />
//                 <User 
//                   className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5" 
//                   style={{ color: '#6b7280' }}
//                 />
//               </div>
//             </div>

//             <div>
//               <label 
//                 className="block text-sm font-medium mb-2"
//                 style={{ color: '#1E3A8A' }}
//               >
//                 Email Address
//               </label>
//               <div className="relative">
//                 <input
//                   type="email"
//                   value={formData.email}
//                   onChange={(e) => handleInputChange('email', e.target.value)}
//                   className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
//                   style={{
//                     borderColor: '#d1d5db',
//                     backgroundColor: '#ffffff',
//                     color: '#1E3A8A',
//                     '--tw-ring-color': '#3b82f6'
//                   } as React.CSSProperties}
//                   placeholder="Enter your email"
//                   required
//                 />
//                 <Mail 
//                   className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5" 
//                   style={{ color: '#6b7280' }}
//                 />
//               </div>
//             </div>

//             <div>
//               <label 
//                 className="block text-sm font-medium mb-2"
//                 style={{ color: '#1E3A8A' }}
//               >
//                 Password
//               </label>
//               <div className="relative">
//                 <input
//                   type={showPassword ? 'text' : 'password'}
//                   value={formData.password}
//                   onChange={(e) => handleInputChange('password', e.target.value)}
//                   className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
//                   style={{
//                     borderColor: '#d1d5db',
//                     backgroundColor: '#ffffff',
//                     color: '#1E3A8A',
//                     '--tw-ring-color': '#3b82f6'
//                   } as React.CSSProperties}
//                   placeholder="Create a password"
//                   required
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="absolute right-3 top-1/2 -translate-y-1/2"
//                 >
//                   {showPassword ? (
//                     <EyeOff className="w-5 h-5" style={{ color: '#6b7280' }} />
//                   ) : (
//                     <Eye className="w-5 h-5" style={{ color: '#6b7280' }} />
//                   )}
//                 </button>
//               </div>
//             </div>

//             <div>
//               <label 
//                 className="block text-sm font-medium mb-2"
//                 style={{ color: '#1E3A8A' }}
//               >
//                 Confirm Password
//               </label>
//               <div className="relative">
//                 <input
//                   type={showConfirmPassword ? 'text' : 'password'}
//                   value={formData.confirmPassword}
//                   onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
//                   className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
//                   style={{
//                     borderColor: '#d1d5db',
//                     backgroundColor: '#ffffff',
//                     color: '#1E3A8A',
//                     '--tw-ring-color': '#3b82f6'
//                   } as React.CSSProperties}
//                   placeholder="Confirm your password"
//                   required
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                   className="absolute right-3 top-1/2 -translate-y-1/2"
//                 >
//                   {showConfirmPassword ? (
//                     <EyeOff className="w-5 h-5" style={{ color: '#6b7280' }} />
//                   ) : (
//                     <Eye className="w-5 h-5" style={{ color: '#6b7280' }} />
//                   )}
//                 </button>
//               </div>
//             </div>

//             <div>
//               <label className="flex items-start gap-2 cursor-pointer">
//                 <input
//                   type="checkbox"
//                   checked={agreeToTerms}
//                   onChange={(e) => setAgreeToTerms(e.target.checked)}
//                   className="w-4 h-4 mt-0.5 rounded border-gray-300"
//                   style={{ accentColor: '#3b82f6' }}
//                 />
//                 <span className="text-sm" style={{ color: '#1E3A8A' }}>
//                   I agree to the <button type="button" className="underline hover:no-underline" style={{ color: '#3b82f6' }}>Terms of Service</button> and <button type="button" className="underline hover:no-underline" style={{ color: '#3b82f6' }}>Privacy Policy</button>
//                 </span>
//               </label>
//             </div>

//             {(authError || (isLoading === false && authError)) && (
//               <div className="p-3 rounded-lg" style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca' }}>
//                 <p className="text-sm" style={{ color: '#dc2626' }}>
//                   {typeof authError === 'string' ? authError : 'Signup failed. Please check your information.'}
//                 </p>
//               </div>
//             )}

//             <button
//               type="submit"
//               disabled={isLoading || !agreeToTerms || formData.password !== formData.confirmPassword}
//               className="w-full py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
//               style={{
//                 backgroundColor: '#3b82f6',
//                 color: '#ffffff'
//               }}
//               onMouseEnter={(e) => {
//                 if (!e.currentTarget.disabled) {
//                   e.currentTarget.style.backgroundColor = '#1E3A8A';
//                 }
//               }}
//               onMouseLeave={(e) => {
//                 if (!e.currentTarget.disabled) {
//                   e.currentTarget.style.backgroundColor = '#3b82f6';
//                 }
//               }}
//             >
//               {isLoading ? 'Creating Account...' : 'Create Account'}
//             </button>

//             <div className="text-center pt-4">
//               <span style={{ color: '#6b7280' }}>Already have an account? </span>
//               <Link
//                 to="/login"
//                 className="font-medium hover:underline"
//                 style={{ color: '#3b82f6' }}
//               >
//                 Sign In
//               </Link>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }



import { useState } from 'react';
import { Mail, User, Eye, EyeOff, Phone } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearError, logout } from '../../features/Auth/UserAuthslice';
import { useSignupMutation } from '../../features/Auth/signup';
import type { RootState } from '../../app/store';

export default function SignUp() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '', // Fixed: was passwordHash
    confirmPassword: '',
    username: '',
    phoneNumber: '', // Added phoneNumber field
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, error: authError } = useSelector((state: RootState) => state.auth);

  const [signup, { isLoading }] = useSignupMutation();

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
            Welcome, {user.fullName || user.email}! You're currently signed in.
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

    // Validation
    if (!agreeToTerms) {
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      return;
    }

    if (formData.password.length < 6) {
      return;
    }

    try {
      // Create user object with proper field mapping
      const userData = {
        fullName: formData.fullName,
        email: formData.email,
        passwordHash: formData.password, // Map form password to User interface passwordHash
        phoneNumber: formData.phoneNumber,
      };
      
      await signup(userData).unwrap();

      // Show success message and redirect to login
      alert('Account created successfully! Please log in with your credentials.');

      // Reset form
      setFormData({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        username: '',
        phoneNumber: '',
      });

      // Navigate to login page
      navigate('/login');
    } catch (error) {
      console.error('Signup failed:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
            Create Account
          </h2>
          <p className="text-gray-600">Join BudgetTracker and start managing your finances</p>
        </div>

        <div
          className="rounded-2xl p-8 shadow-xl border"
          style={{
            backgroundColor: 'white',
            borderColor: '#e5e7eb'
          }}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: '#1E3A8A' }}
              >
                Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
                  style={{
                    borderColor: '#d1d5db',
                    backgroundColor: '#ffffff',
                    color: '#1E3A8A',
                    '--tw-ring-color': '#3b82f6'
                  } as React.CSSProperties}
                  placeholder="Enter your full name"
                  required
                />
                <User
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: '#6b7280' }}
                />
              </div>
            </div>

            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: '#1E3A8A' }}
              >
                Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
                  style={{
                    borderColor: '#d1d5db',
                    backgroundColor: '#ffffff',
                    color: '#1E3A8A',
                    '--tw-ring-color': '#3b82f6'
                  } as React.CSSProperties}
                  placeholder="Choose a username"
                  required
                />
                <User
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: '#6b7280' }}
                />
              </div>
            </div>

            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: '#1E3A8A' }}
              >
                Phone Number
              </label>
              <div className="relative">
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                  className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
                  style={{
                    borderColor: '#d1d5db',
                    backgroundColor: '#ffffff',
                    color: '#1E3A8A',
                    '--tw-ring-color': '#3b82f6'
                  } as React.CSSProperties}
                  placeholder="Enter your phone number"
                  required
                />
                <Phone
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: '#6b7280' }}
                />
              </div>
            </div>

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
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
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
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
                  style={{
                    borderColor: '#d1d5db',
                    backgroundColor: '#ffffff',
                    color: '#1E3A8A',
                    '--tw-ring-color': '#3b82f6'
                  } as React.CSSProperties}
                  placeholder="Create a password"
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
            </div>

            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: '#1E3A8A' }}
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  className="w-full px-4 py-3 pr-10 border rounded-lg transition-colors focus:outline-none focus:ring-2"
                  style={{
                    borderColor: '#d1d5db',
                    backgroundColor: '#ffffff',
                    color: '#1E3A8A',
                    '--tw-ring-color': '#3b82f6'
                  } as React.CSSProperties}
                  placeholder="Confirm your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" style={{ color: '#6b7280' }} />
                  ) : (
                    <Eye className="w-5 h-5" style={{ color: '#6b7280' }} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeToTerms}
                  onChange={(e) => setAgreeToTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-gray-300"
                  style={{ accentColor: '#3b82f6' }}
                />
                <span className="text-sm" style={{ color: '#1E3A8A' }}>
                  I agree to the <button type="button" className="underline hover:no-underline" style={{ color: '#3b82f6' }}>Terms of Service</button> and <button type="button" className="underline hover:no-underline" style={{ color: '#3b82f6' }}>Privacy Policy</button>
                </span>
              </label>
            </div>

            {(authError || (isLoading === false && authError)) && (
              <div className="p-3 rounded-lg" style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca' }}>
                <p className="text-sm" style={{ color: '#dc2626' }}>
                  {typeof authError === 'string' ? authError : 'Signup failed. Please check your information.'}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !agreeToTerms || formData.password !== formData.confirmPassword}
              className="w-full py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              style={{
                backgroundColor: '#3b82f6',
                color: '#ffffff'
              }}
              onMouseEnter={(e) => {
                if (!e.currentTarget.disabled) {
                  e.currentTarget.style.backgroundColor = '#1E3A8A';
                }
              }}
              onMouseLeave={(e) => {
                if (!e.currentTarget.disabled) {
                  e.currentTarget.style.backgroundColor = '#3b82f6';
                }
              }}
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>

            <div className="text-center pt-4">
              <span style={{ color: '#6b7280' }}>Already have an account? </span>
              <Link
                to="/login"
                className="font-medium hover:underline"
                style={{ color: '#3b82f6' }}
              >
                Sign In
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
