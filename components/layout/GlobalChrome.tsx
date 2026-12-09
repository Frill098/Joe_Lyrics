'use client'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'

// Lecteur (et lecteur YouTube react-player) téléchargé seulement après la première demande de lecture :
// aucune page ne paie ce poids tant que l'utilisateur n'écoute rien.
const GlobalMusicBar = dynamic(() => import('@/components/player/GlobalMusicBar'), { ssr: false })

export default function GlobalChrome() {
  const pathname = usePathname()
  const { currentTrack } = useMusicPlayer()
  if (pathname?.startsWith('/auth')) return null
  // Le bouton de thème est dans l'en-tête (un second bouton s'affichait ici, non positionné)
  return currentTrack ? <GlobalMusicBar /> : null
}
