/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Manrope Variable"', 'Manrope', 'system-ui', 'sans-serif'],
      },
      colors: {
        canvas: '#F8FAFC',
        ink: '#0F172A',
        line: '#E2E8F0',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.03), 0 12px 32px -24px rgba(15, 23, 42, 0.18)',
        pop: '0 24px 64px -20px rgba(15, 23, 42, 0.28)',
        button: '0 1px 2px rgba(15, 23, 42, 0.06), 0 8px 20px -12px rgba(79, 70, 229, 0.6)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(0.985)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        modalIn: {
          '0%': { opacity: '0', transform: 'translateY(24px) scale(0.975)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        overlayIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        rowIn: {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        toastIn: {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        softPulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'scale-in': 'scaleIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) both',
        'modal-in': 'modalIn 0.34s cubic-bezier(0.22, 1, 0.36, 1) both',
        'overlay-in': 'overlayIn 0.22s ease-out both',
        'row-in': 'rowIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) both',
        'toast-in': 'toastIn 0.3s cubic-bezier(0.22, 1, 0.36, 1) both',
        'soft-pulse': 'softPulse 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
