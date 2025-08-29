/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          pink: '#ff00ff',
          cyan: '#00eaff',
          purple: '#7a00ff',
          lime: '#b8ff3d',
        },
        bg: {
          dark: '#0a0a0f',
          panel: 'rgba(16,16,32,0.6)'
        }
      },
      boxShadow: {
        neon: '0 0 10px rgba(255,0,255,0.6), 0 0 20px rgba(0,234,255,0.5)'
      },
      backdropBlur: {
        xs: '2px'
      }
    },
  },
  plugins: [],
}

