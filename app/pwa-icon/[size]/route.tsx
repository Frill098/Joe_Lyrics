import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'
import { parseIconRequest } from '@/lib/pwa-icons'
import { THEME_COLORS } from '@/lib/theme-colors'

const dark = THEME_COLORS.dark

/** Part de la taille occupée par la lettre : réduite pour la variante maskable (zone centrale sûre de 80 %) */
const GLYPH_RATIO = 0.62
const MASKABLE_GLYPH_RATIO = 0.4

// Icône d'application générée (provisoire en attendant le logo définitif)
export async function GET(request: NextRequest, { params }: { params: Promise<{ size: string }> }) {
  const parsed = parseIconRequest((await params).size, request.nextUrl.searchParams.get('maskable'))
  if (!parsed) return new Response('Taille d’icône inconnue', { status: 404 })

  const { size, maskable } = parsed
  const glyph = Math.round(size * (maskable ? MASKABLE_GLYPH_RATIO : GLYPH_RATIO))

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: dark.page,
          // Hors maskable : coins arrondis comme l'icône du site ; maskable : plein cadre (le système découpe)
          borderRadius: maskable ? 0 : Math.round(size * 0.22),
          color: dark.accent,
          fontSize: glyph,
          fontWeight: 800,
        }}
      >
        J
      </div>
    ),
    { width: size, height: size, headers: { 'Cache-Control': 'public, max-age=86400, immutable' } }
  )
}
