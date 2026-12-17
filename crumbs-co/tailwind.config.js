/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand palette (spec §4)
        cream: '#FFF8F0',
        cocoa: '#3E2723',
        caramel: '#D4A373',
        strawberry: '#F28482',
        mint: '#84A98C',
        sand: '#EADBC8',
        // Semantic tokens that flip in dark mode (see index.css)
        page: v('page'),
        surface: v('surface'),
        ink: v('ink'),
        line: v('line'),
        muted: v('muted'),
        price: v('price'),
        danger: v('danger'),
        success: v('success'),
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        page: '1200px',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.4s infinite',
      },
    },
  },
  plugins: [],
};
