/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        crimson: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#dc143c', // Nepal Flag Crimson Red
          700: '#be123c',
          800: '#9f1239',
          900: '#881337',
          950: '#4c0519',
        },
        himalaya: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7', // Royal Himalayan Blue
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          950: '#002868', // Deep Nepal Blue
        },
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          950: '#06264f',
        },
        slate: {
          850: '#111a2e',
          900: '#0b1329', // Warm deep midnight slate
          950: '#070c18', // Warm deep background
        },
        human: {
          warm: '#f59e0b',
          amber: '#fbbf24',
          emerald: '#10b981',
          teal: '#14b8a6',
          rose: '#f43f5e',
          sky: '#38bdf8',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Outfit', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'sans-serif'],
        humanist: ['"Plus Jakarta Sans"', 'Outfit', '"Noto Sans Devanagari"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glow': '0 0 25px -5px rgba(2, 132, 199, 0.35)',
        'glow-lg': '0 0 45px -8px rgba(2, 132, 199, 0.45)',
        'glow-crimson': '0 0 25px -5px rgba(220, 20, 60, 0.35)',
        'glow-warm': '0 0 30px -5px rgba(245, 158, 11, 0.25)',
        'glow-humanist': '0 12px 35px -8px rgba(2, 132, 199, 0.2), 0 4px 20px -2px rgba(245, 158, 11, 0.12)',
        'glow-card': '0 12px 36px -10px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.08)',
      }
    },
  },
  plugins: [],
}
