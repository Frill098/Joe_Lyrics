'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import HorizontalScroller, { ScrollItem } from '@/components/shared/HorizontalScroller'
import AlbumCard from '@/components/shared/AlbumCard'

interface Album {
  id_album: number
  slug: string
  titre: string
  couverture?: string | null
  annee_sortie: number
  artiste: {
    nom: string
    slug: string
  }
}

interface RecentAlbumsProps {
  albums: Album[]
}

export default function RecentAlbums({ albums }: RecentAlbumsProps) {
  if (albums.length === 0) return null

  return (
    <section style={{ backgroundColor: 'var(--bg-surface)' }}>
      <HorizontalScroller title="Albums récents" viewAllHref="/albums">
        {albums.map(album => (
          <ScrollItem key={album.id_album}>
            <AlbumCard album={album} variant="large" />
          </ScrollItem>
        ))}
      </HorizontalScroller>
    </section>
  )
}
