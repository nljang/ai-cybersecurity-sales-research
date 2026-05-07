/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#18212f',
        graphite: '#3b4658',
        signal: '#1f7a8c',
        ember: '#d1495b',
        mist: '#f4f7f9',
      },
    },
  },
  plugins: [],
};
