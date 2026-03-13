/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0d1117',
          card: '#161b22',
          elevated: '#21262d',
          border: '#30363d',
          text: '#c9d1d9',
          muted: '#8b949e',
        },
        status: {
          healthy: '#22c55e',
          warning: '#f59e0b',
          critical: '#ef4444',
          unknown: '#6b7280',
          offline: '#374151',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-critical': 'pulseCritical 1s ease-in-out infinite',
        'flow': 'flow 2s linear infinite',
      },
      keyframes: {
        pulseCritical: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(239, 68, 68, 0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(239, 68, 68, 0)' },
        },
        flow: {
          '0%': { strokeDashoffset: '20' },
          '100%': { strokeDashoffset: '0' },
        },
      },
    },
  },
  plugins: [],
};
