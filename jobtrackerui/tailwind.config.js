/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#172033',
        muted: '#778196',
        brand: {
          50: '#eef4ff',
          100: '#dce8ff',
          500: '#4f7df3',
          600: '#3e69dc',
          700: '#3154b4',
        },
      },
      boxShadow: {
        card: '0 2px 12px rgba(27, 43, 74, 0.045)',
      },
    },
  },
  plugins: [],
};
