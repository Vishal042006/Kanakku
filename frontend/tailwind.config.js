/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0B132B',       // Deep navy foundation
          slate: '#1C2541',      // Secondary slate
          navy: '#3A506B',       // Muted navy
          surface: '#F8F9FA',    // Warm light background
          card: '#FFFFFF',       // Clean card background
          teal: '#0D9488',       // Primary accent teal
          emerald: '#10B981',    // Success / Fair price
          amber: '#F59E0B',      // Caution / Clarify
          rose: '#EF4444',       // Alert / Higher than indicative
          border: '#E2E8F0',     // Subtle border
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
