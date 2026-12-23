/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#18231f',
        muted: '#66736d',
        paper: '#f7f8f6',
        line: '#e5e9e5',
        brand: { DEFAULT: '#286b52', dark: '#1e523e', soft: '#eaf3ed' },
        accent: '#e7a64b',
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 12px 35px rgba(27, 47, 37, .07)' },
    },
  },
  plugins: [],
};
