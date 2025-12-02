/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Brand colors using your exact palette
        brand: {
          primary: '#1E3A8A',
          primaryLight: '#3B82F6',
          light: '#F3F4F6',
          white: '#FFFFFF',
          dark: '#1E3A8A',
          accent: '#3B82F6',
          surface: '#F3F4F6',
        },
        // Semantic color tokens
        primary: '#1E3A8A',
        accent: '#3B82F6',
        surface: '#F3F4F6',
        background: '#ffffff',
        // Text colors with proper contrast
        text: {
          primary: '#1E3A8A',
          secondary: '#3B82F6',
          muted: 'rgba(30, 58, 138, 0.7)',
        },
        // Border colors
        border: {
          subtle: '#E5E7EB',
          accent: '#3B82F6',
          primary: '#1E3A8A',
        },
        // State colors
        success: '#3B82F6',
        warning: '#1E3A8A',
        error: '#1E3A8A',
        info: '#3B82F6',
      },
      // Extend with semantic CSS custom properties
      backgroundColor: {
        'primary': 'var(--color-bg-primary)',
        'secondary': 'var(--color-bg-secondary)',
        'surface': 'var(--color-surface-primary)',
      },
      textColor: {
        'primary': 'var(--color-text-primary)',
        'secondary': 'var(--color-text-secondary)',
        'muted': 'var(--color-text-muted)',
      },
      borderColor: {
        'subtle': 'var(--color-border-subtle)',
        'accent': 'var(--color-border-accent)',
        'primary': 'var(--color-border-primary)',
      },
    },
  },
  plugins: [],
};
