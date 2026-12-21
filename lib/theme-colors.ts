/**
 * Palette de référence de JoeLyrics (refonte UI, Lot 1).
 *
 * Mode clair : direction B « Terre & lumière ». Mode sombre : direction A « Nuit d'adoration ».
 * Les mêmes valeurs sont déclarées en canaux RGB dans `app/globals.css` (`--c-<nom>`) ;
 * le test `tests/ui/theme-tokens.test.ts` vérifie que les deux restent identiques.
 *
 * Ce module sert uniquement là où le CSS ne s'applique pas : balise `theme-color`,
 * icône et image Open Graph générées, page d'erreur globale. Partout ailleurs,
 * utiliser les classes Tailwind sémantiques (`bg-page`, `text-fg`, `bg-accent`…).
 */

export const THEME_TOKENS = [
  'page',
  'surface',
  'subtle',
  'line',
  'line-strong',
  'fg',
  'fg-muted',
  'fg-faint',
  'accent',
  'accent-ink',
  'accent-contrast',
  'danger',
  'danger-contrast',
  'success',
  'warning',
  'info',
  'on-media',
  'scrim',
] as const

export type ThemeToken = (typeof THEME_TOKENS)[number]
export type ThemeMode = 'light' | 'dark'
export type ThemePalette = Readonly<Record<ThemeToken, string>>

export const THEME_COLORS: Readonly<Record<ThemeMode, ThemePalette>> = {
  light: {
    page: '#FAF6EF',
    surface: '#FFFFFF',
    subtle: '#F1EADF',
    line: '#E6DDCF',
    'line-strong': '#CFC2AE',
    fg: '#1E1A16',
    'fg-muted': '#4F4740',
    'fg-faint': '#625950',
    accent: '#C2512B',
    'accent-ink': '#A8431F',
    'accent-contrast': '#FFFFFF',
    danger: '#B42318',
    'danger-contrast': '#FFFFFF',
    success: '#1F6B45',
    warning: '#8A5300',
    info: '#2F5D6B',
    'on-media': '#FFFFFF',
    scrim: '#000000',
  },
  dark: {
    page: '#0E0B14',
    surface: '#1A1622',
    subtle: '#241F2E',
    line: '#2E2839',
    'line-strong': '#463D55',
    fg: '#F4EFE6',
    'fg-muted': '#C4BCCE',
    'fg-faint': '#A79FB3',
    accent: '#F2B544',
    'accent-ink': '#F2B544',
    'accent-contrast': '#1A1205',
    danger: '#F87171',
    'danger-contrast': '#1A0505',
    success: '#6FCF97',
    warning: '#FBBF24',
    info: '#7DB9C9',
    'on-media': '#FFFFFF',
    scrim: '#000000',
  },
}
