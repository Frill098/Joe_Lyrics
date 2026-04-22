import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Authentification - JoeLyrics',
  description: 'Connexion et inscription à JoeLyrics',
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Layout minimal sans header ni footer pour les pages d'authentification
  return <>{children}</>
}
