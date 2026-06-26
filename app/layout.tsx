import type { Metadata } from 'next'
import '@fontsource/montserrat/400.css'
import '@fontsource/montserrat/600.css'
import '@fontsource/montserrat/700.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import './globals.css'
import SessionProvider from '@/components/providers/SessionProvider'
import ToastProvider from '@/components/ui/ToastProvider'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { MusicPlayerProvider } from '@/components/providers/MusicPlayerProvider'
import GlobalChrome from '@/components/layout/GlobalChrome'
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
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
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'JoeLyrics - Paroles Gospel Béninois',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'JoeLyrics - Paroles Gospel Béninois',
    description: 'Au commencement était la Parole - Plateforme dédiée aux paroles des chants gospel béninois',
    images: ['/og-image.png'],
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
  verification: {
    // Ajouter les codes de vérification ici
    // google: 'google-site-verification-code',
    // yandex: 'yandex-verification-code',
    // bing: 'bing-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" suppressHydrationWarning className={cn("font-sans", geist.variable)}>
      {/* Script anti-flash : s'exécute avant tout rendu */}
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const saved = localStorage.getItem('joelyrics-theme');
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
      <body className="flex flex-col min-h-screen" suppressHydrationWarning>
        <SessionProvider>
          <MusicPlayerProvider>
            <ThemeProvider>
              <ToastProvider>
                {children}
                <GlobalChrome />
              </ToastProvider>
            </ThemeProvider>
          </MusicPlayerProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
