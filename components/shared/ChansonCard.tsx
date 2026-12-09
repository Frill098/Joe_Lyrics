'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/Card'
import { Music2, ChevronRight, Mic2, Play, Pause } from 'lucide-react'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import ImageWithFallback from '@/components/shared/ImageWithFallback'

interface ChansonCardProps {
  chanson: {
    id_chanson: number
    slug: string
    titre: string
    duree?: string | null
    image_url?: string | null
    artiste: {
      nom: string
      slug: string
    }
    album?: {
      titre: string
      couverture?: string | null
    } | null
    youtube_url?: string | null
  }
  variant?: 'default' | 'compact' | 'large'
}

export default function ChansonCard({ chanson, variant = 'default' }: ChansonCardProps) {
  const router = useRouter()
  const { playTrack, currentTrack, isPlaying, togglePlay } = useMusicPlayer()
  const isCurrentlyPlaying = currentTrack?.id === chanson.id_chanson && isPlaying

  const handlePlayClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (currentTrack?.id === chanson.id_chanson) {
      togglePlay()
    } else if (chanson.youtube_url) {
      playTrack({
        id: chanson.id_chanson,
        titre: chanson.titre,
        artiste: chanson.artiste.nom,
        artisteSlug: chanson.artiste.slug,
        slug: chanson.slug,
        youtube_url: chanson.youtube_url,
        image_url: chanson.image_url || chanson.album?.couverture,
        duree: chanson.duree,
      })
    }
  }

  if (variant === 'compact') {
    return (
      <Link href={`/chansons/${chanson.slug}`}>
        <div className="flex items-center gap-3 p-3 rounded-xl theme-hover transition-colors cursor-pointer group">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-accent/10 border border-accent/20">
            <Music2 size={20} style={{ color: 'var(--primary-text)' }} />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm truncate theme-text group-hover:text-accent-ink transition-colors">
              {chanson.titre}
            </h4>
            <span 
              className="text-xs theme-text-muted hover:text-accent-ink transition-colors cursor-pointer"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                router.push(`/artistes/${chanson.artiste.slug}`)
              }}
            >
              {chanson.artiste.nom}
            </span>
          </div>
          {chanson.youtube_url && (
            <button
              onClick={handlePlayClick}
              className="bg-accent w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
            >
              {isCurrentlyPlaying ? (
                <Pause size={14} className="text-accent-contrast" />
              ) : (
                <Play size={14} className="text-accent-contrast ml-0.5" />
              )}
            </button>
          )}
        </div>
      </Link>
    )
  }

  if (variant === 'large') {
    return (
      <Link href={`/chansons/${chanson.slug}`}>
        <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden group theme-card w-36 sm:w-40">
          <div className="aspect-square relative overflow-hidden">
            <ImageWithFallback
              src={chanson.image_url}
              fallbackSrc={chanson.album?.couverture}
              alt={chanson.titre}
              type="chanson"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              iconSize={48}
            />
            {chanson.youtube_url && (
              <div className="absolute inset-0 bg-scrim bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                <button
                  onClick={handlePlayClick}
                  className="bg-accent w-12 h-12 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all transform scale-75 group-hover:scale-100 hover:scale-110"
                >
                  {isCurrentlyPlaying ? (
                    <Pause size={20} className="text-accent-contrast" />
                  ) : (
                    <Play size={20} className="text-accent-contrast ml-1" />
                  )}
                </button>
              </div>
            )}
          </div>
          <CardContent className="p-3">
            <h3 className="font-bold text-sm mb-1 truncate theme-text group-hover:text-accent-ink transition-colors"
               >
              {chanson.titre}
            </h3>
            <span
              className="text-xs theme-text-muted hover:text-accent-ink transition-colors flex items-center gap-1 cursor-pointer"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                router.push(`/artistes/${chanson.artiste.slug}`)
              }}
            >
              <Mic2 size={11} />
              {chanson.artiste.nom}
            </span>
            {chanson.album && (
              <p className="text-xs mt-0.5 truncate theme-text-faint">
                {chanson.album.titre}
              </p>
            )}
          </CardContent>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={`/chansons/${chanson.slug}`}>
      <Card className="group hover:scale-[1.02] cursor-pointer theme-card">
        <CardContent className="py-4">
          <div className="flex items-center gap-3">
            {/* Icône musicale */}
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 bg-accent/10 border border-accent/20">
              <Music2 size={20} style={{ color: 'var(--primary-text)' }} />
            </div>

            {/* Texte */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base truncate theme-text group-hover:text-accent-ink transition-colors duration-200"
                 >
                {chanson.titre}
              </h3>
              <span
                className="flex items-center gap-1 text-sm mt-0.5 theme-text-muted hover:text-accent-ink transition-colors cursor-pointer"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  router.push(`/artistes/${chanson.artiste.slug}`)
                }}
              >
                <Mic2 size={12} />
                {chanson.artiste.nom}
              </span>
            </div>

            {/* Bouton Play ou Flèche */}
            {chanson.youtube_url ? (
              <button
                onClick={handlePlayClick}
                className="bg-accent w-10 h-10 rounded-full flex items-center justify-center text-accent-contrast transition-all hover:scale-110 active:scale-95 shrink-0"
              >
                {isCurrentlyPlaying ? (
                  <Pause size={16} />
                ) : (
                  <Play size={16} className="ml-0.5" />
                )}
              </button>
            ) : (
              <ChevronRight size={18} style={{ color: 'var(--primary-text)' }}
                            className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
