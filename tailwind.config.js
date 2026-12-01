/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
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
          foreground: '#ffffff',
        },
        gold:  '#FFD700',
        coral: '#FF7F50',
        border:      'var(--border)',
        input:       'var(--border)',
        ring:        '#40E0D0',
        background:  'var(--bg-page)',
        foreground:  'var(--text-primary)',
        card: {
          DEFAULT:    'var(--bg-card)',
          foreground: 'var(--text-primary)',
        },
        secondary: {
          DEFAULT:    'var(--bg-surface-2)',
          foreground: 'var(--text-primary)',
        },
        muted: {
          DEFAULT:    'var(--bg-surface-2)',
          foreground: 'var(--text-muted)',
        },
        destructive: {
          DEFAULT:    '#ef4444',
          foreground: '#ffffff',
        },
      },
      // Échelle unique de superposition : lecteur < nav < modale < toast
      zIndex: {
        player: '55',
        nav:    '60',
        modal:  '80',
        'modal-top': '85',
        toast:  '90',
      },
      fontFamily: {
        montserrat: ['Montserrat', 'sans-serif'],
        inter:      ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
