import { ImageResponse } from 'next/og'

// Favicon généré (provisoire en attendant le logo définitif)
export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #2DD4BF, #0F766E)',
          borderRadius: 14,
          color: 'white',
          fontSize: 40,
          fontWeight: 800,
        }}
      >
        J
      </div>
    ),
    size
  )
}
