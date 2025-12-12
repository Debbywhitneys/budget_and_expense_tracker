import { useState, useEffect } from 'react';
import {
  User,
  Shield,
  Eye,
  EyeOff,
  Save,
  X
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../app/store';
import { logout } from '../../features/Auth/UserAuthslice';
import {
  useGetUserQuery
} from '../../features/Users/usersApi';
import {
  useUpdateProfileMutation
} from '../../features/Settings/SettingsApi';
import {
  useGetNotificationsQuery
} from '../../features/Notifications/NotificationsApi';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [_, setError] = useState<string | null>(null);

  // Get current user from auth state
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  
  // Fetch user data
  const { data: userData, isLoading: isUserLoading, refetch: refetchUser } = useGetUserQuery(currentUser?.user_id || 0, {
    skip: !currentUser?.user_id
  });
  
  // Fetch notifications for unread count
  const { data: notifications } = useGetNotificationsQuery();
  
  // Mutations
  const [updateProfileMutation, { isLoading: isUpdating }] = useUpdateProfileMutation();

  // Local state for form management
  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    timezone: 'EST (UTC-5)',
    currency: 'USD'
  });

  // Initialize form data when user data is loaded
  useEffect(() => {
    if (userData) {
      const initialProfileData = {
        fullName: userData.fullName || '',
        email: userData.email || '',
        phoneNumber: userData.phoneNumber || '',
        timezone: userData.timezone || 'EST (UTC-5)',
        currency: userData.currency || 'USD'
      };
      
      setProfileData(initialProfileData);
      
      // Reset unsaved changes flag
      setHasUnsavedChanges(false);
    }
  }, [userData]);

  // Check for unsaved changes
  useEffect(() => {
    if (!userData) return;
    
    const hasProfileChanges =
      profileData.fullName !== (userData.fullName || '') ||
      profileData.email !== (userData.email || '') ||
      profileData.phoneNumber !== (userData.phoneNumber || '') ||
      profileData.timezone !== (userData.timezone || 'EST (UTC-5)') ||
      profileData.currency !== (userData.currency || 'USD');
    
    setHasUnsavedChanges(hasProfileChanges);
  }, [profileData, userData]);

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
    { id: 'security', label: 'Security', icon: <Shield className="w-4 h-4" /> }
  ];

  const handleProfileSave = async () => {
    if (!currentUser?.user_id) return;
    
    try {
      // Transform to backend snake_case format
      const updateData = {
        full_name: profileData.fullName,
        email: profileData.email,
        phone_number: profileData.phoneNumber,
        timezone: profileData.timezone,
        currency: profileData.currency
      };
      
      await updateProfileMutation(updateData).unwrap();
      
      // Refetch user data to get updated preferences
      await refetchUser();
      
      alert('Profile updated successfully!');
      setHasUnsavedChanges(false);
      setError(null);
    } catch (error: { data?: { message?: string } } | unknown) {
      console.error('Failed to update profile:', error);
      const errorMessage = (error as { data?: { message?: string } })?.data?.message || 'Please try again.';
      setError(errorMessage);
      alert(`Failed to update profile: ${errorMessage}`);
    }
  };

  const handleResetChanges = () => {
    if (userData) {
      setProfileData({
        fullName: userData.fullName || '',
        email: userData.email || '',
        phoneNumber: userData.phoneNumber || '',
        timezone: userData.timezone || 'EST (UTC-5)',
        currency: userData.currency || 'USD'
      });
    }
    
    setHasUnsavedChanges(false);
  };

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    
    if (passwordForm.newPassword.length < 8) {
      alert('Password must be at least 8 characters long!');
      return;
    }
    
    try {
      // Note: This would need to be implemented in the backend
      alert('Password change feature coming soon!');
      
      // Reset form
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error: { data?: { message?: string } } | unknown) {
      console.error('Failed to change password:', error);
      const errorMessage = (error as { data?: { message?: string } })?.data?.message || 'Failed to change password. Please try again.';
      setError(errorMessage);
      alert(errorMessage);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      dispatch(logout());
      window.location.href = '/login';
    }
  };

  const getUnreadNotificationCount = () => {
    return notifications?.filter(n => !n.isRead).length || 0;
  };

  if (isUserLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-500 mt-1">Manage your account profile and preferences</p>
          </div>
          <div className="flex items-center space-x-3">
            {hasUnsavedChanges && (
              <span className="text-sm text-amber-600 font-medium animate-pulse">
                You have unsaved changes
              </span>
            )}
            <button 
              onClick={handleResetChanges}
              disabled={!hasUnsavedChanges}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <X className="w-4 h-4" />
              <span>Reset</span>
            </button>
            <button 
              onClick={handleProfileSave}
              disabled={!hasUnsavedChanges || isUpdating}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{isUpdating ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Settings Sidebar */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    activeTab === tab.id
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.id === 'notifications' && getUnreadNotificationCount() > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                      {getUnreadNotificationCount()}
                    </span>
                  )}
                </button>
              ))}
            </nav>
            
            {/* Quick Stats */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Account Info</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">User ID</span>
                  <span className="font-medium text-indigo-600">{currentUser?.user_id || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Role</span>
                  <span className="font-medium text-indigo-600">{currentUser?.role?.toUpperCase() || 'USER'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Unread Notifications</span>
                  <span className="font-medium text-red-600">{getUnreadNotificationCount()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-9">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-1">Profile Information</h2>
                <p className="text-sm text-gray-500 mb-6">Update your personal details</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileData.fullName}
                      onChange={(e) => setProfileData({...profileData, fullName: e.target.value})}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter your email"
                    />
                    <p className="text-xs text-gray-500 mt-2">Used for login and notifications</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profileData.phoneNumber}
                      onChange={(e) => setProfileData({...profileData, phoneNumber: e.target.value})}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Currency
                    </label>
                    <select
                      value={profileData.currency}
                      onChange={(e) => setProfileData({...profileData, currency: e.target.value})}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="GBP">GBP - British Pound</option>
                      <option value="CAD">CAD - Canadian Dollar</option>
                      <option value="AUD">AUD - Australian Dollar</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Timezone
                    </label>
                    <select
                      value={profileData.timezone}
                      onChange={(e) => setProfileData({...profileData, timezone: e.target.value})}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="EST (UTC-5)">EST (UTC-5)</option>
                      <option value="PST (UTC-8)">PST (UTC-8)</option>
                      <option value="CST (UTC-6)">CST (UTC-6)</option>
                      <option value="MST (UTC-7)">MST (UTC-7)</option>
                      <option value="GMT (UTC+0)">GMT (UTC+0)</option>
                      <option value="CET (UTC+1)">CET (UTC+1)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-6 mt-6 border-t border-gray-200">
                  <button
                    onClick={handleProfileSave}
                    disabled={isUpdating}
                    className="px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isUpdating ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-1">Security Settings</h2>
                <p className="text-sm text-gray-500 mb-6">Manage your account security</p>

                <div className="space-y-6">
                  <div className="border border-gray-200 rounded-lg p-5">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Change Password</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Current Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            value={passwordForm.currentPassword}
                            onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent pr-10"
                            placeholder="Enter current password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                          >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          New Password
                        </label>
                        <input
                          type="password"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Enter new password (min. 8 characters)"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Confirm new password"
                        />
                      </div>
                      <div className="flex justify-end">
                        <button
                          onClick={handlePasswordChange}
                          className="px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
                        >
                          Update Password
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="border border-red-200 rounded-lg p-5">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Danger Zone</h3>
                    <div className="space-y-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-red-50 rounded-lg gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900">Logout</p>
                          <p className="text-xs text-gray-500">Sign out of your account</p>
                        </div>
                        <button 
                          onClick={handleLogout}
                          className="px-4 py-2.5 text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition flex items-center justify-center space-x-2 min-w-[120px]"
                        >
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}