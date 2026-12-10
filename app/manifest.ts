import type { MetadataRoute } from 'next'
import { THEME_COLORS } from '@/lib/theme-colors'

// Manifeste de l'application installable (écran d'accueil du téléphone, ouverture sans barre de navigateur).
// Couleurs : mode clair (fond de l'écran de démarrage) ; la barre du système suit le thème de l'appareil
// grâce aux balises theme-color du layout.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'JoeLyrics',
    short_name: 'JoeLyrics',
    description: 'Paroles des chants gospel béninois, synchronisées et consultables hors ligne.',
    lang: 'fr',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: THEME_COLORS.light.page,
    theme_color: THEME_COLORS.light.page,
    categories: ['music', 'lifestyle'],
    icons: [
      { src: '/pwa-icon/192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon/512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon/512?maskable=1', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
