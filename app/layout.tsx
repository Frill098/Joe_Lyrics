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
import ThemeToggle from '@/components/ui/ThemeToggle'
import GlobalMusicBar from '@/components/player/GlobalMusicBar'

export const metadata: Metadata = {
  title: 'JoeLyrics - Paroles Gospel Béninois',
  description: 'Au commencement était la Parole - Plateforme dédiée aux paroles des chants gospel béninois',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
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
                <ThemeToggle />
                <GlobalMusicBar />
              </ToastProvider>
            </ThemeProvider>
          </MusicPlayerProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
