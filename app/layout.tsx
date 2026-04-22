import type { Metadata } from 'next'
import '@fontsource/montserrat/400.css'
import '@fontsource/montserrat/600.css'
import '@fontsource/montserrat/700.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import './globals.css'
import SessionProvider from '@/components/providers/SessionProvider'
import ToastProvider from '@/components/ui/ToastProvider'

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
    <html lang="fr">
      <body className="flex flex-col min-h-screen">
        <SessionProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
