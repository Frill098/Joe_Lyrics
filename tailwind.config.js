/** Couleur Tailwind adossée à un token CSS (canaux RGB) : supporte les opacités, ex. bg-accent/15 */
const token = name => `rgb(var(--c-${name}) / <alpha-value>)`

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
        // Tokens sémantiques (valeurs : app/globals.css, référence : lib/theme-colors.ts)
        page:    token('page'),
        surface: token('surface'),
        subtle:  token('subtle'),
        line: {
          DEFAULT: token('line'),
          strong:  token('line-strong'),
        },
        fg: {
          DEFAULT: token('fg'),
          muted:   token('fg-muted'),
          faint:   token('fg-faint'),
        },
        accent: {
          DEFAULT:  token('accent'),
          ink:      token('accent-ink'),
          contrast: token('accent-contrast'),
        },
        danger: {
          DEFAULT:  token('danger'),
          contrast: token('danger-contrast'),
        },
        success:    token('success'),
        warning:    token('warning'),
        info:       token('info'),
        'on-media': token('on-media'),
        scrim:      token('scrim'),

        // Noms historiques (shadcn, ancien thème) rebranchés sur les tokens
        primary: {
          DEFAULT:    token('accent-ink'),
          dark:       token('accent-ink'),
          foreground: token('accent-contrast'),
        },
        gold:  token('accent'),
        coral: token('accent'),
        border:      'var(--border)',
        input:       'var(--border)',
        ring:        token('accent-ink'),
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
          DEFAULT:    token('danger'),
          foreground: token('danger-contrast'),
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
        // Titres : Fraunces (next/font, variable --font-display) ; texte : Inter
        display: ['var(--font-display)', 'Georgia', 'serif'],
        inter:   ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
