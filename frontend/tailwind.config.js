/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f9',
          100: '#dce6f3',
          200: '#bfd2ea',
          300: '#92b3dc',
          400: '#5f8cc8',
          500: '#3b6db0',
          600: '#2a5391',
          700: '#224274',
          800: '#102A43',
          900: '#0A192F',
          950: '#061020',
        },
        electric: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
        },
        canvas: '#F1F5F9',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 4px 24px -4px rgba(10, 25, 47, 0.08), 0 1px 4px -1px rgba(10, 25, 47, 0.04)',
        glow: '0 0 24px rgba(14, 165, 233, 0.25)',
      },
      animation: {
        'pulse-warning': 'pulseWarning 1.8s ease-in-out infinite',
        'pulse-critical': 'pulseCritical 0.85s ease-in-out infinite',
        'score-flash': 'scoreFlash 1.2s ease-in-out 4',
      },
      keyframes: {
        pulseWarning: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.82', transform: 'scale(1.02)' },
        },
        pulseCritical: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(220,38,38,0.5)' },
          '50%': { opacity: '0.9', transform: 'scale(1.04)', boxShadow: '0 0 0 8px rgba(220,38,38,0)' },
        },
        scoreFlash: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.55', transform: 'scale(1.03)' },
        },
      },
    },
  },
  plugins: [],
};
