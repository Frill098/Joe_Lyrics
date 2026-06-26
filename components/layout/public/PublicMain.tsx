'use client'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'

export default function PublicMain({ children }: { children: React.ReactNode }) {
  const { currentTrack } = useMusicPlayer()
  return (
    <main className={`flex-1 ${currentTrack ? 'pb-20 md:pb-0' : ''}`}>
      {children}
    </main>
  )
}
