import { ImageResponse } from 'next/og'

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
          background: 'linear-gradient(135deg, #14B8A6 0%, #0F766E 55%, #134E4A 100%)',
          color: 'white',
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -2 }}>JoeLyrics</div>
        <div style={{ fontSize: 40, marginTop: 16, opacity: 0.9 }}>Paroles des chants gospel béninois</div>
        <div style={{ fontSize: 28, marginTop: 40, opacity: 0.8, fontStyle: 'italic' }}>
          « Au commencement était la Parole »
        </div>
      </div>
    ),
    size
  )
}
