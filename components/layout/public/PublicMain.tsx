'use client'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'

export default function PublicMain({ children }: { children: React.ReactNode }) {
  const { currentTrack } = useMusicPlayer()
  return (
    <main
      className={`flex-1 ${
        // Mobile: always add bottom-nav height (56px); if player active add player height too (64px)
        currentTrack
          ? 'pb-[calc(56px+64px)] lg:pb-0'
          : 'pb-14 lg:pb-0'
      }`}
    >
      {children}
    </main>
  )
}
