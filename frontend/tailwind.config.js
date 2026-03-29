/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f0f0ff',
          100: '#e4e4fe',
          200: '#cccafd',
          300: '#aea8fb',
          400: '#9278f8',
          500: '#7c5af4',
          600: '#6c3dea',
          700: '#5d2ed0',
          800: '#4d27aa',
          900: '#412387',
        },
      },
    },
  },
  plugins: [],
};
