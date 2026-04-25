'use client'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'
import { Music2, ChevronRight, Mic2, Play, Pause } from 'lucide-react'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'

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
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
               style={{ background: 'rgba(13,148,136,0.10)', border: '1px solid rgba(64,224,208,0.2)' }}>
            <Music2 size={20} style={{ color: 'var(--primary-text)' }} />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
              {chanson.titre}
            </h4>
            <span 
              className="text-xs theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 transition-colors cursor-pointer"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                window.location.href = `/artistes/${chanson.artiste.slug}`
              }}
            >
              {chanson.artiste.nom}
            </span>
          </div>
          {chanson.youtube_url && (
            <button
              onClick={handlePlayClick}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              {isCurrentlyPlaying ? (
                <Pause size={14} className="text-white" />
              ) : (
                <Play size={14} className="text-white ml-0.5" />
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
        <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden group theme-card">
          <div className="aspect-square relative overflow-hidden"
               style={{ background: 'linear-gradient(135deg, rgba(13,148,136,0.12), rgba(64,224,208,0.08))' }}>
            {chanson.album?.couverture ? (
              <img
                src={chanson.album.couverture}
                alt={chanson.titre}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Music2 size={48} style={{ color: 'var(--primary-text)' }} />
              </div>
            )}
            {chanson.youtube_url && (
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                <button
                  onClick={handlePlayClick}
                  className="w-16 h-16 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all transform scale-75 group-hover:scale-100 hover:scale-110"
                  style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}
                >
                  {isCurrentlyPlaying ? (
                    <Pause size={24} className="text-white" />
                  ) : (
                    <Play size={24} className="text-white ml-1" />
                  )}
                </button>
              </div>
            )}
          </div>
          <CardContent className="p-4">
            <h3 className="font-bold text-lg mb-1 truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors"
                style={{ fontFamily: 'Montserrat' }}>
              {chanson.titre}
            </h3>
            <span 
              className="text-sm theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 transition-colors flex items-center gap-1 cursor-pointer"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                window.location.href = `/artistes/${chanson.artiste.slug}`
              }}
            >
              <Mic2 size={12} />
              {chanson.artiste.nom}
            </span>
            {chanson.album && (
              <p className="text-xs mt-1 truncate theme-text-faint">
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
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                 style={{ background: 'rgba(13,148,136,0.10)', border: '1px solid rgba(64,224,208,0.2)' }}>
              <Music2 size={20} style={{ color: 'var(--primary-text)' }} />
            </div>

            {/* Texte */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors duration-200"
                  style={{ fontFamily: 'Montserrat' }}>
                {chanson.titre}
              </h3>
              <span
                className="flex items-center gap-1 text-sm mt-0.5 theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 transition-colors cursor-pointer"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  window.location.href = `/artistes/${chanson.artiste.slug}`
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
                className="w-10 h-10 rounded-full flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 shrink-0"
                style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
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
