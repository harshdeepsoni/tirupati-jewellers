/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bgMain: '#FAF7F0',
        darkGreen: '#193C32',
        darkBrown: '#2C1E19',
        lightBeige: '#EEE2C9',
        cardBeige: '#F0E7D6',
        goldAccent: '#C49338',
        textPrimary: '#2D211C',
        textSecondary: '#74685F',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Cinzel', 'Georgia', 'serif'],
        sans: ['Montserrat', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
