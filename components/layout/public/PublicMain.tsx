'use client'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'

/**
 * Conteneur de page publique : englobe le contenu ET le footer pour que
 * la barre de navigation mobile et le mini-lecteur ne masquent jamais le bas de page.
 */
export default function PublicMain({ children }: { children: React.ReactNode }) {
  const { currentTrack } = useMusicPlayer()
  const bottomSpacing = currentTrack ? 'pb-nav-player lg:pb-24' : 'pb-nav lg:pb-0'
  return <div className={`flex min-h-dvh flex-col ${bottomSpacing}`}>{children}</div>
}
