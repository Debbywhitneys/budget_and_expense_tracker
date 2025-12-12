import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { 
  UserSettings,
  UserProfile,
  UpdateUserProfile,
  NotificationSettings,
  PrivacySettings,
  SecuritySettings,
  ThemeSettings,
  PasswordChangeRequest,
  ExportUserDataRequest,
  ExportUserDataResponse,
  DeleteAccountRequest,
  ActiveSession
} from '../../types/user/types';

export const settingsApi = createApi({
  reducerPath: 'settingsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Settings', 'Profile', 'Security', 'Notifications'],
  endpoints: (builder) => ({
    // Get all user settings
    getUserSettings: builder.query<UserSettings, void>({
      query: () => ({
        url: '/settings',
        method: 'GET',
      }),
      providesTags: ['Settings'],
    }),

    // Update user profile
    updateProfile: builder.mutation<UserProfile, UpdateUserProfile>({
      query: (profileData) => ({
        url: '/settings/profile',
        method: 'PUT',
        body: profileData,
      }),
      invalidatesTags: ['Profile', 'Settings'],
    }),

    // Upload profile picture
    uploadProfilePicture: builder.mutation<{ avatarUrl: string }, FormData>({
      query: (formData) => ({
        url: '/settings/profile/avatar',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Profile'],
    }),

    // Update notification settings
    updateNotificationSettings: builder.mutation<NotificationSettings, NotificationSettings>({
      query: (settings) => ({
        url: '/settings/notifications',
        method: 'PUT',
        body: settings,
      }),
      invalidatesTags: ['Notifications', 'Settings'],
    }),

    // Update privacy settings
    updatePrivacySettings: builder.mutation<PrivacySettings, PrivacySettings>({
      query: (settings) => ({
        url: '/settings/privacy',
        method: 'PUT',
        body: settings,
      }),
      invalidatesTags: ['Settings'],
    }),

    // Update theme settings
    updateThemeSettings: builder.mutation<ThemeSettings, ThemeSettings>({
      query: (settings) => ({
        url: '/settings/theme',
        method: 'PUT',
        body: settings,
      }),
      invalidatesTags: ['Settings'],
    }),

    // Get security settings
    getSecuritySettings: builder.query<SecuritySettings, void>({
      query: () => ({
        url: '/settings/security',
        method: 'GET',
      }),
      providesTags: ['Security'],
    }),

    // Change password
    changePassword: builder.mutation<{ success: boolean }, PasswordChangeRequest>({
      query: (passwordData) => ({
        url: '/settings/security/password',
        method: 'PUT',
        body: passwordData,
      }),
      invalidatesTags: ['Security'],
    }),

    // Enable/Disable two-factor authentication
    toggleTwoFactor: builder.mutation<{ enabled: boolean }, { code?: string }>({
      query: (data) => ({
        url: '/settings/security/2fa',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Security'],
    }),

    // Get active sessions
    getActiveSessions: builder.query<ActiveSession[], void>({
      query: () => ({
        url: '/settings/security/sessions',
        method: 'GET',
      }),
      providesTags: ['Security'],
    }),

    // Revoke specific session
    revokeSession: builder.mutation<{ success: boolean }, string>({
      query: (sessionId) => ({
        url: `/settings/security/sessions/${sessionId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Security'],
    }),

    // Revoke all sessions except current
    revokeAllSessions: builder.mutation<{ success: boolean }, void>({
      query: () => ({
        url: '/settings/security/sessions/revoke-all',
        method: 'POST',
      }),
      invalidatesTags: ['Security'],
    }),

    // Export user data
    exportUserData: builder.mutation<ExportUserDataResponse, ExportUserDataRequest>({
      query: (exportRequest) => ({
        url: '/settings/export',
        method: 'POST',
        body: exportRequest,
      }),
    }),

    // Delete account
    deleteAccount: builder.mutation<{ success: boolean }, DeleteAccountRequest>({
      query: (deleteRequest) => ({
        url: '/settings/delete',
        method: 'DELETE',
        body: deleteRequest,
      }),
    }),

    // Get notification preferences
    getNotificationPreferences: builder.query<NotificationSettings, void>({
      query: () => ({
        url: '/settings/notifications',
        method: 'GET',
      }),
      providesTags: ['Notifications'],
    }),

    // Update specific notification setting
    updateNotificationPreference: builder.mutation<NotificationSettings, { key: keyof NotificationSettings; value: boolean }>({
      query: ({ key, value }) => ({
        url: `/settings/notifications/${key}`,
        method: 'PUT',
        body: { value },
      }),
      invalidatesTags: ['Notifications', 'Settings'],
    }),

    // Verify password (for sensitive operations)
    verifyPassword: builder.mutation<{ valid: boolean }, { password: string }>({
      query: ({ password }) => ({
        url: '/settings/verify-password',
        method: 'POST',
        body: { password },
      }),
    }),

    // Update account preferences
    updateAccountPreferences: builder.mutation<void, {
      timezone?: string;
      language?: string;
      currency?: string;
      dateFormat?: string;
    }>({
      query: (preferences) => ({
        url: '/settings/preferences',
        method: 'PUT',
        body: preferences,
      }),
      invalidatesTags: ['Settings'],
    }),

    // Get account statistics
    getAccountStats: builder.query<{
      totalTransactions: number;
      totalGroups: number;
      dataExportCount: number;
      lastLogin: string;
      accountAge: string;
    }, void>({
      query: () => ({
        url: '/settings/stats',
        method: 'GET',
      }),
    }),
  }),
});

export const {
  useGetUserSettingsQuery,
  useUpdateProfileMutation,
  useUploadProfilePictureMutation,
  useUpdateNotificationSettingsMutation,
  useUpdatePrivacySettingsMutation,
  useUpdateThemeSettingsMutation,
  useGetSecuritySettingsQuery,
  useChangePasswordMutation,
  useToggleTwoFactorMutation,
  useGetActiveSessionsQuery,
  useRevokeSessionMutation,
  useRevokeAllSessionsMutation,
  useExportUserDataMutation,
  useDeleteAccountMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferenceMutation,
  useVerifyPasswordMutation,
  useUpdateAccountPreferencesMutation,
  useGetAccountStatsQuery,
} = settingsApi;