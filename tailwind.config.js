/** @type {import('tailwindcss').Config} */
const v = (n) => `rgb(var(--${n}) / <alpha-value>)`;
module.exports = {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#10208F', dark: '#0A1666', light: '#2C45D4', 50: '#EEF1FF', 100: '#DDE3FF' },
        gold: { DEFAULT: '#D4AF37', deep: '#A67C00', light: '#F4E4A1' },
        ink: v('ink'),
        surface: v('surface'),
        soft: v('soft'),
      },
      fontFamily: { sans: ['Poppins', 'Noto Sans Ethiopic', 'system-ui', 'sans-serif'] },
      keyframes: {
        fade: { from: { opacity: 0 }, to: { opacity: 1 } },
        sheet: { from: { transform: 'translateY(40px)', opacity: 0 }, to: { transform: 'none', opacity: 1 } },
        pop: { from: { transform: 'scale(.92)', opacity: 0 }, to: { transform: 'none', opacity: 1 } },
        rise: { from: { transform: 'translateY(14px)', opacity: 0 }, to: { transform: 'none', opacity: 1 } },
        pageIn: { from: { transform: 'translateY(8px)', opacity: 0 }, to: { transform: 'none', opacity: 1 } },
      },
      animation: {
        fade: 'fade .2s ease-out',
        sheet: 'sheet .28s cubic-bezier(.2,.8,.2,1)',
        pop: 'pop .22s ease-out',
        rise: 'rise .4s cubic-bezier(.2,.8,.2,1) both',
        pageIn: 'pageIn .3s ease-out both',
      },
    },
  },
  plugins: [],
};
