/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',   // ← AJOUT CRITIQUE
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#40E0D0',
          dark:    '#30D5C8',
        },
        gold:  '#FFD700',
        coral: '#FF7F50',
      },
      fontFamily: {
        montserrat: ['Montserrat', 'sans-serif'],
        inter:      ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
