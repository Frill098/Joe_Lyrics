import { ImageResponse } from 'next/og'
import { THEME_COLORS } from '@/lib/theme-colors'

const dark = THEME_COLORS.dark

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
          background: dark.page,
          borderRadius: 14,
          color: dark.accent,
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
