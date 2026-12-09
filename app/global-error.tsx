'use client'

import { THEME_COLORS } from '@/lib/theme-colors'

const light = THEME_COLORS.light

// Dernier recours si le layout racine lui-même plante : styles en ligne (pas de CSS global chargé)
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: light.page, color: light.fg }}>
        <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div style={{ textAlign: 'center', maxWidth: 420 }}>
            <h1 style={{ fontSize: 28, marginBottom: 12 }}>JoeLyrics est momentanément indisponible</h1>
            <p style={{ color: light['fg-muted'], marginBottom: 24 }}>Une erreur inattendue s&apos;est produite. Merci de réessayer.</p>
            <button
              type="button"
              onClick={reset}
              style={{ background: light.accent, color: light['accent-contrast'], border: 0, borderRadius: 999, padding: '12px 24px', fontWeight: 600, cursor: 'pointer' }}
            >
              Réessayer
            </button>
          </div>
        </main>
      </body>
    </html>
  )
}
