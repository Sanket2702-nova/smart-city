/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB', // Blue branding
          hover: '#1d4ed8',
        },
        secondary: {
          DEFAULT: '#10B981', // Emerald resolved
          hover: '#059669',
        },
        success: '#22C55E',   // Green active indicators
        warning: '#F59E0B',   // Amber progress
        danger: {
          DEFAULT: '#EF4444', // Red critical / SOS
          hover: '#dc2626',
        },
        info: '#06B6D4',      // Cyan weather/info
        bgLight: '#F8FAFC',   // Off-white slate
        cardLight: '#FFFFFF',  // White cards
        textPrimary: '#1E293B', // Dark slate
        textSecondary: '#64748B', // Slate gray
        darkBg: '#0F172A',     // Dark mode background
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
