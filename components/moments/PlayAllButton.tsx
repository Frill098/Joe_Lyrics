'use client'

import { Play } from 'lucide-react'
import type { ChansonListItem } from '@/lib/data/chanson-list'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'

/** Lance tous les chants écoutables de la liste, dans l'ordre affiché */
export default function PlayAllButton({ chansons }: { chansons: ChansonListItem[] }) {
  const { playAlbum } = useMusicPlayer()
  const tracks = chansons
    .filter(c => c.youtube_url)
    .map(c => ({
      id: c.id_chanson,
      titre: c.titre,
      artiste: c.artiste.nom,
      artisteSlug: c.artiste.slug,
      slug: c.slug,
      youtube_url: c.youtube_url ?? '',
      image_url: c.album?.couverture ?? c.image_url,
      duree: c.duree,
    }))
  if (tracks.length === 0) return null
  return (
    <button type="button" onClick={() => playAlbum(tracks)} className="btn-primary">
      <Play size={18} fill="currentColor" aria-hidden="true" /> Tout écouter
    </button>
  )
}
