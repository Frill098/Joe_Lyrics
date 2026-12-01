import Link from 'next/link'
import { Music2, Home, Search } from 'lucide-react'

export const metadata = {
  title: 'Page introuvable | JoeLyrics',
  robots: { index: false },
}

export default function NotFound() {
  return (
    <main id="contenu" className="min-h-dvh flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md page-enter">
        <div className="w-20 h-20 rounded-3xl mx-auto mb-6 flex items-center justify-center bg-teal-500/10">
          <Music2 size={36} className="theme-text-accent" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold theme-text-accent mb-2">Erreur 404</p>
        <h1 className="text-3xl sm:text-4xl font-bold theme-text mb-3">Cette page est introuvable</h1>
        <p className="theme-text-muted mb-8">
          Le chant ou la page que vous cherchez a peut-être été déplacé ou supprimé.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="btn-primary">
            <Home size={18} aria-hidden="true" /> Retour à l&apos;accueil
          </Link>
          <Link href="/search" className="btn-secondary">
            <Search size={18} aria-hidden="true" /> Rechercher
          </Link>
        </div>
      </div>
    </main>
  )
}
