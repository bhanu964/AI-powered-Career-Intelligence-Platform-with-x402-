/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        night: {
          950: '#070b17',
          900: '#0a0f1f',
          800: '#111731',
          700: '#1a2242',
        },
        volt: {
          400: '#22d3ee',
          500: '#6366f1',
          600: '#a855f7',
        },
      },
      animation: {
        float: 'float 8s ease-in-out infinite',
        'pulse-slow': 'pulse 4s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-16px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        careervolt: {
          primary: '#6366f1',
          'primary-content': '#ffffff',
          secondary: '#22d3ee',
          'secondary-content': '#0a0f1f',
          accent: '#a855f7',
          'accent-content': '#ffffff',
          neutral: '#111731',
          'neutral-content': '#e2e8f0',
          'base-100': '#0a0f1f',
          'base-200': '#0a0f1f',
          'base-300': '#111731',
          'base-content': '#e2e8f0',
          info: '#22d3ee',
          success: '#34d399',
          warning: '#fbbf24',
          error: '#fb7185',
        },
      },
      {
        light: {
          primary: '#6366f1',
          'primary-content': '#ffffff',
          secondary: '#06b6d4',
          'secondary-content': '#082f49',
          accent: '#a855f7',
          'accent-content': '#ffffff',
          neutral: '#334155',
          'neutral-content': '#ffffff',
          'base-100': '#ffffff',
          'base-200': '#f1f5f9',
          'base-300': '#e2e8f0',
          'base-content': '#1e293b',
          info: '#0891b2',
          'info-content': '#ffffff',
          success: '#059669',
          'success-content': '#ffffff',
          warning: '#b45309',
          'warning-content': '#ffffff',
          error: '#e11d48',
          'error-content': '#ffffff',
        },
      },
      'dark',
    ],
    darkTheme: 'careervolt',
  },
}