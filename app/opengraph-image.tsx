import { ImageResponse } from 'next/og'
import { THEME_COLORS } from '@/lib/theme-colors'

const dark = THEME_COLORS.dark

// Image de partage (Facebook, WhatsApp, X…) générée — provisoire en attendant le visuel définitif
export const alt = 'JoeLyrics — Paroles des chants gospel béninois'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: dark.page,
          color: dark.fg,
        }}
      >
        <div style={{ display: 'flex', fontSize: 96, fontWeight: 800, letterSpacing: -2 }}>
          Joe<span style={{ color: dark.accent }}>Lyrics</span>
        </div>
        <div style={{ fontSize: 40, marginTop: 16, color: dark['fg-muted'] }}>Paroles des chants gospel béninois</div>
        <div style={{ fontSize: 28, marginTop: 40, color: dark['fg-faint'], fontStyle: 'italic' }}>
          « Au commencement était la Parole »
        </div>
      </div>
    ),
    size
  )
}
