import type { Metadata, Viewport } from 'next'
import { Fraunces } from 'next/font/google'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import './globals.css'
import SessionProvider from '@/components/providers/SessionProvider'
import ToastProvider from '@/components/ui/ToastProvider'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { MusicPlayerProvider } from '@/components/providers/MusicPlayerProvider'
import OfflineProvider from '@/components/providers/OfflineProvider'
import { FavoritesProvider } from '@/components/providers/FavoritesProvider'
import GlobalChrome from '@/components/layout/GlobalChrome'
import { getSiteUrl } from '@/lib/site-url'
import { THEME_COLORS } from '@/lib/theme-colors'

// Police des titres (servie par le site lui-même : compatible CSP font-src 'self')
const fraunces = Fraunces({ subsets: ['latin'], axes: ['opsz'], display: 'swap', variable: '--font-display' })

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Contenu jusque sous l'encoche / la barre d'accueil iPhone (géré par pt-safe / pb-safe)
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: THEME_COLORS.light.page },
    { media: '(prefers-color-scheme: dark)', color: THEME_COLORS.dark.page },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'JoeLyrics - Paroles Gospel Béninois',
    template: '%s | JoeLyrics'
  },
  description: 'Au commencement était la Parole - Plateforme dédiée aux paroles des chants gospel béninois. Découvrez les paroles synchronisées, les artistes, albums et actualités gospel du Bénin.',
  keywords: [
    'gospel',
    'bénin',
    'paroles',
    'lyrics',
    'musique',
    'chants',
    'chrétien',
    'fon',
    'artistes',
    'albums',
    'JoeLyrics'
  ],
  // iPhone : icône de l'écran d'accueil et ouverture sans barre de Safari (le manifeste ne suffit pas sur iOS)
  icons: { apple: '/pwa-icon/180' },
  appleWebApp: { capable: true, title: 'JoeLyrics', statusBarStyle: 'default' },
  authors: [{ name: 'JoeLyrics' }],
  creator: 'JoeLyrics',
  publisher: 'JoeLyrics',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: '/',
    siteName: 'JoeLyrics',
    title: 'JoeLyrics - Paroles Gospel Béninois',
    description: 'Au commencement était la Parole - Plateforme dédiée aux paroles des chants gospel béninois',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'JoeLyrics - Paroles Gospel Béninois',
    description: 'Au commencement était la Parole - Plateforme dédiée aux paroles des chants gospel béninois',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={fraunces.variable} suppressHydrationWarning>
      {/* Script anti-flash : s'exécute avant tout rendu */}
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var saved = null;
                try { saved = localStorage.getItem('joelyrics-theme'); } catch (e) {}
                // BUG-25 : même validation que ThemeProvider, sinon une valeur inconnue
                // ferait diverger ce script du thème appliqué ensuite par React.
                if (saved !== 'dark' && saved !== 'light') { saved = null; }
                const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                const theme = saved || (systemDark ? 'dark' : 'light');
                if (theme === 'dark') {
                  document.documentElement.classList.add('dark');
                }
              })();
            `,
          }}
        />
      </head>
      <body className="flex flex-col min-h-dvh" suppressHydrationWarning>
        <SessionProvider>
          <FavoritesProvider>
            <MusicPlayerProvider>
              <ThemeProvider>
                <ToastProvider>
                  {children}
                  <GlobalChrome />
                  <OfflineProvider />
                </ToastProvider>
              </ThemeProvider>
            </MusicPlayerProvider>
          </FavoritesProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
