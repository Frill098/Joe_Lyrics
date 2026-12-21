import Link from 'next/link'
import { WifiOff, Heart, Home } from 'lucide-react'

export const metadata = {
  title: 'Hors ligne | JoeLyrics',
  robots: { index: false },
}

/**
 * Page servie par le service worker quand une page demandée n'est ni accessible
 * ni déjà enregistrée sur l'appareil (Lot 6, UI-26).
 */
export default function HorsLignePage() {
  return (
    <main id="contenu" className="min-h-dvh flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md page-enter">
        <div className="w-20 h-20 rounded-3xl mx-auto mb-6 flex items-center justify-center bg-accent/10">
          <WifiOff size={36} className="theme-text-accent" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold theme-text-accent mb-2">Pas de connexion</p>
        <h1 className="text-3xl sm:text-4xl font-bold theme-text mb-3">Vous êtes hors ligne</h1>
        <p className="theme-text-muted mb-8">
          Cette page n&apos;est pas disponible sans connexion. Les paroles de vos favoris, elles,
          restent consultables même sans réseau.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/favorites" className="btn-primary">
            <Heart size={18} aria-hidden="true" /> Mes favoris
          </Link>
          <Link href="/" className="btn-secondary">
            <Home size={18} aria-hidden="true" /> Accueil
          </Link>
        </div>
      </div>
    </main>
  )
}
