// ============== SIMPLIFIED APPLICATION CONFIGURATION ==============

// // Simple, safe environment variable access
// const getEnvVar = (key: string, defaultValue: string): string => {
//   const value = import.meta.env?.[key];
//   return value ? String(value) : defaultValue;
// };

// const getEnvBool = (key: string, defaultValue = false): boolean => {
//   const value = import.meta.env?.[key];
//   return value ? value === 'true' : defaultValue;
// };

// // Simple configuration object
// export const config = {
//   apiUrl: getEnvVar('VITE_API_URL', 'http://localhost:3002'),
//   appName: getEnvVar('VITE_APP_NAME', 'Budget & Expense Tracker'),
//   appVersion: getEnvVar('VITE_APP_VERSION', '1.0.0'),
//   environment: getEnvVar('VITE_ENVIRONMENT', 'development'),
  
//   features: {
//     notifications: getEnvBool('VITE_ENABLE_NOTIFICATIONS'),
//     analytics: getEnvBool('VITE_ENABLE_ANALYTICS', true),
//     analyticsDashboard: getEnvBool('VITE_ENABLE_ANALYTICS_DASHBOARD', true),
//     groupFeatures: getEnvBool('VITE_ENABLE_GROUP_FEATURES', true),
//   },
  
//   // Development flags
//   isDevelopment: import.meta.env.DEV === true,
//   isProduction: import.meta.env.PROD === true,
// };

// // Helper functions
// export const isFeatureEnabled = (feature: keyof typeof config.features): boolean => {
//   return config.features[feature] === true;
// };

// export const getApiUrl = (endpoint: string): string => {
//   const baseUrl = config.apiUrl.replace(/\/$/, '');
//   const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
//   return `${baseUrl}${cleanEndpoint}`;
// };

// No console logging during development to prevent Vite reloads