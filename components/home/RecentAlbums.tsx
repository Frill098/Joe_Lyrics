import type { AlbumListItem } from '@/lib/data/home'
import HorizontalScroller, { ScrollItem } from '@/components/shared/HorizontalScroller'
import AlbumCard from '@/components/shared/AlbumCard'

interface RecentAlbumsProps {
  albums: AlbumListItem[]
}

export default function RecentAlbums({ albums }: RecentAlbumsProps) {
  if (albums.length === 0) return null

  return (
    <section aria-label="Albums récents">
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
