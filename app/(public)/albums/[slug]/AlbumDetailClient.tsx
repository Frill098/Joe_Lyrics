'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useToast } from '@/lib/toast'
import ChansonCard from '@/components/shared/ChansonCard'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import { Play, Pause, Disc3, Mic2, ArrowRight } from 'lucide-react'
import { apiFetch, getApiError } from '@/lib/api-client'

interface Album {
  id_album: number
  slug: string
  titre: string
  annee_sortie: number
  description?: string | null
  couverture?: string | null
  artiste: {
    id_artiste: number
    nom: string
    slug: string
    photo?: string | null
  }
  chansons: Array<{
    id_chanson: number
    slug: string
    titre: string
    duree?: string | null
    image_url?: string | null
    youtube_url?: string | null
    numero_piste?: number | null
  }>
  _count: {
    chansons: number
  }
}

interface AlbumDetailClientProps {
  initialAlbum: Album
  slug: string
}

export default function AlbumDetailClient({
  initialAlbum,
  slug
}: AlbumDetailClientProps) {
  const router = useRouter()
  const toast = useToast()
  const { data: session } = useSession()
  const userId = session?.user?.id
  const { playAlbum, currentTrack, isPlaying, togglePlay } = useMusicPlayer()
  const [album, setAlbum] = useState<Album | null>(initialAlbum)
  const [loading, setLoading] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)
  const [favoriteBusy, setFavoriteBusy] = useState(false)

  // État réel du favori côté serveur (utilisateur connecté uniquement)
  useEffect(() => {
    if (!userId) {
      setIsFavorite(false)
      return
    }
    const controller = new AbortController()
    apiFetch<{ id_cible: number }[]>('/api/favoris?type_cible=album', { signal: controller.signal })
      .then(({ data }) => setIsFavorite(data.some(f => f.id_cible === initialAlbum.id_album)))
      .catch(() => { /* état inconnu : le bouton reste à « Ajouter » */ })
    return () => controller.abort()
  }, [userId, initialAlbum.id_album])

  const isAlbumPlaying = album?.chansons.some(c => c.id_chanson === currentTrack?.id) && isPlaying

  const handlePlayAlbum = () => {
    if (!album) return
    
    if (isAlbumPlaying) {
      togglePlay()
    } else {
      const tracks = album.chansons
        .filter(c => c.youtube_url)
        .sort((a, b) => (a.numero_piste || 0) - (b.numero_piste || 0))
        .map(c => ({
          id: c.id_chanson,
          titre: c.titre,
          artiste: album.artiste.nom,
          artisteSlug: album.artiste.slug,
          slug: c.slug,
          youtube_url: c.youtube_url!,
          image_url: c.image_url || album.couverture,
          duree: c.duree,
        }))
      
      if (tracks.length > 0) {
        playAlbum(tracks)
      } else {
        toast.error('Aucune chanson disponible pour la lecture')
      }
    }
  }

  useEffect(() => {
    if (!initialAlbum) {
      fetchAlbum()
    }
  }, [slug])

  const fetchAlbum = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/albums/${slug}`)
      if (!response.ok) {
        if (response.status === 404) {
          toast.error('Album non trouvé')
          router.push('/albums')
          return
        }
        throw new Error('Erreur lors du chargement')
      }
      const data = await response.json()
      setAlbum(data.data)
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement de l\'album')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleFavorite = async () => {
    if (!userId) {
      router.push(`/auth/login?callbackUrl=${encodeURIComponent(`/albums/${slug}`)}`)
      return
    }
    if (favoriteBusy) return

    const wasFavorite = isFavorite
    const params = new URLSearchParams({ type_favori: 'album', id_element: String(initialAlbum.id_album) })
    setFavoriteBusy(true)
    setIsFavorite(!wasFavorite) // mise à jour optimiste
    try {
      await apiFetch(`/api/favoris?${params}`, { method: wasFavorite ? 'DELETE' : 'POST' })
      toast.success(wasFavorite ? 'Retiré des favoris' : 'Ajouté aux favoris')
    } catch (error) {
      setIsFavorite(wasFavorite) // retour arrière
      toast.error(getApiError(error, 'Action impossible'))
    } finally {
      setFavoriteBusy(false)
    }
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: album?.titre,
        text: `Découvrez l'album "${album?.titre}" de ${album?.artiste.nom}`,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Lien copié dans le presse-papier')
    }
  }

  const calculateTotalDuration = () => {
    if (!album?.chansons) return '0:00'
    
    let totalSeconds = 0
    album.chansons.forEach(chanson => {
      if (chanson.duree) {
        const parts = chanson.duree.split(':')
        if (parts.length === 2) {
          totalSeconds += parseInt(parts[0]) * 60 + parseInt(parts[1])
        } else if (parts.length === 3) {
          totalSeconds += parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2])
        }
      }
    })

    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60

    if (hours > 0) {
      return `${hours}h ${minutes}min`
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[var(--primary)] mx-auto mb-4"></div>
          <p className="theme-text-muted">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!album) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="text-center">
          <p className="text-2xl mb-4 theme-text">Album non trouvé</p>
          <Link href="/albums" className="theme-text-accent hover:opacity-80">
            Retour aux albums
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      {/* Hero Section */}
      <div className="relative">
        {/* Background blur effect - mode sombre uniquement */}
        <div className="absolute inset-0 dark:bg-gradient-to-b dark:from-purple-900/20 dark:to-transparent h-96"></div>
        
        <div className="container mx-auto px-4 py-6 md:py-12 relative">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Album Cover */}
            <div className="w-32 md:w-72 lg:w-80 flex-shrink-0 mx-auto md:mx-0">
              <div className="aspect-square rounded-2xl overflow-hidden group"
                   style={{ boxShadow: 'var(--shadow-card)' }}>
                <ImageWithFallback
                  src={album.couverture}
                  alt={album.titre}
                  type="album"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  iconSize={128}
                />
              </div>
            </div>

            {/* Album Info */}
            <div className="flex-1">
              <div className="mb-4">
                <span className="text-sm theme-text-muted uppercase tracking-wider">Album</span>
              </div>
              
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-4 md:mb-6 theme-text">
                {album.titre}
              </h1>

              <div className="flex items-center gap-4 mb-6">
                <Link href={`/artistes/${album.artiste.slug}`}>
                  <div className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                    {album.artiste.photo ? (
                      <img
                        src={album.artiste.photo}
                        alt={album.artiste.nom}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full flex items-center justify-center"
                           style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                        <Mic2 className="w-6 h-6 text-white" />
                      </div>
                    )}
                    <span className="text-xl font-semibold theme-text">{album.artiste.nom}</span>
                  </div>
                </Link>
              </div>

              <div className="flex items-center gap-6 text-sm theme-text-muted mb-8">
                <span>{album.annee_sortie}</span>
                <span>•</span>
                <span>{album._count.chansons} {album._count.chansons > 1 ? 'chansons' : 'chanson'}</span>
                <span>•</span>
                <span>{calculateTotalDuration()}</span>
              </div>

              {album.description && (
                <p className="theme-text-muted mb-8 max-w-2xl leading-relaxed">
                  {album.description}
                </p>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4">
                <button 
                  onClick={handlePlayAlbum}
                  className="px-8 py-3 rounded-full font-semibold flex items-center gap-2 transition-all text-white hover:scale-105 active:scale-95"
                  style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
                >
                  {isAlbumPlaying ? (
                    <>
                      <Pause size={18} />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play size={18} />
                      Écouter l'album
                    </>
                  )}
                </button>

                <button
                  onClick={handleToggleFavorite}
                  disabled={favoriteBusy}
                  aria-pressed={isFavorite}
                  className={`px-6 py-3 rounded-full font-semibold flex items-center gap-2 transition-all ${
                    isFavorite
                      ? 'bg-[#F97316] hover:bg-[#EA580C] text-white'
                      : 'theme-card theme-hover'
                  }`}
                >
                  <svg className="w-5 h-5" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  {isFavorite ? 'Favori' : 'Ajouter'}
                </button>

                <button
                  onClick={handleShare}
                  className="px-6 py-3 rounded-full font-semibold flex items-center gap-2 transition-all theme-card theme-hover"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  Partager
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tracklist */}
      <div className="container mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold mb-6 theme-text">Liste des chansons</h2>
        
        {album.chansons.length === 0 ? (
          <div className="theme-card p-8 text-center">
            <p className="theme-text-muted">Aucune chanson dans cet album pour le moment</p>
          </div>
        ) : (
          <div className="theme-card overflow-hidden">
            {album.chansons
              .sort((a, b) => (a.numero_piste || 0) - (b.numero_piste || 0))
              .map((chanson, index) => (
                <Link
                  key={chanson.id_chanson}
                  href={`/chansons/${chanson.slug}`}
                  className="flex items-center gap-4 p-4 theme-hover transition-colors theme-divider border-b last:border-b-0 group"
                >
                  <span className="theme-text-muted w-8 text-center font-medium">
                    {chanson.numero_piste || index + 1}
                  </span>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold theme-text group-hover:text-[var(--primary-text)] transition-colors truncate">
                      {chanson.titre}
                    </h3>
                    <p className="text-sm theme-text-muted">{album.artiste.nom}</p>
                  </div>

                  {chanson.duree && (
                    <span className="theme-text-muted text-sm">{chanson.duree}</span>
                  )}
                </Link>
              ))}
          </div>
        )}
      </div>

      {/* More from Artist */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold theme-text">Plus de {album.artiste.nom}</h2>
          <Link
            href={`/artistes/${album.artiste.slug}`}
            className="theme-text-accent hover:opacity-80 text-sm font-medium"
          >
            <span className="inline-flex items-center gap-1">Voir tout <ArrowRight size={14} /></span>
          </Link>
        </div>
        
        <div className="theme-text-muted text-center py-8">
          <p>Chargement des autres albums...</p>
        </div>
      </div>
    </div>
  )
}
