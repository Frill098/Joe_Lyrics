'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[page] Erreur inattendue:', error)
  }, [error])

  return (
    <main id="contenu" className="min-h-[70dvh] flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md page-enter" role="alert">
        <div className="w-20 h-20 rounded-3xl mx-auto mb-6 flex items-center justify-center bg-amber-500/10">
          <AlertTriangle size={36} className="text-amber-500" aria-hidden="true" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold theme-text mb-3">Une erreur est survenue</h1>
        <p className="theme-text-muted mb-8">
          Le chargement de cette page a échoué. Réessayez dans un instant.
          {error.digest && <span className="block text-xs mt-2 theme-text-faint">Référence : {error.digest}</span>}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button type="button" onClick={reset} className="btn-primary">
            <RotateCcw size={18} aria-hidden="true" /> Réessayer
          </button>
          <Link href="/" className="btn-secondary">
            <Home size={18} aria-hidden="true" /> Accueil
          </Link>
        </div>
      </div>
    </main>
  )
}
