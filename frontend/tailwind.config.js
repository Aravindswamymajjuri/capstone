/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Pine — authority + agriculture. Cohesive with the app's original green.
        brand: {
          50: '#eef4f0', 100: '#d7e6dd', 200: '#b0ccbd', 300: '#82ad95',
          400: '#4f8c6c', 500: '#2d6a4f', 600: '#1f5540', 700: '#1b4332',
          800: '#132f24', 900: '#0e2019',
        },
        // Marigold — civic-ceremonial warmth (the accent, used sparingly).
        accent: {
          50: '#fdf6e9', 100: '#f9e7c4', 200: '#f2cf8b', 300: '#ecb85a',
          400: '#e8a33d', 500: '#d18a24', 600: '#b8741a', 700: '#935a16',
        },
        paper: '#f4f6f3', // cool green-gray, not cream
        ink: '#14261e',
        line: '#dbe2dc',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
