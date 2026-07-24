'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useToast } from '@/lib/toast'
import FavoriteButton from '@/components/shared/FavoriteButton'
import SubscribeButton from '@/components/artistes/SubscribeButton'
import { Mic2, Music2, Disc3, Play, Pause, Camera, ArrowRight, Headphones, Globe } from 'lucide-react'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'

interface Artiste {
  id_artiste: number
  slug: string
  nom: string
  biographie?: string | null
  photo?: string | null
  liens_sociaux?: {
    youtube?: string
    facebook?: string
    instagram?: string
    twitter?: string
    spotify?: string
    deezer?: string
    website?: string
  } | null
  albums: Array<{
    id_album: number
    slug: string
    titre: string
    annee_sortie: number
    couverture?: string | null
    _count: {
      chansons: number
    }
  }>
  chansons: Array<{
    id_chanson: number
    slug: string
    titre: string
    youtube_url?: string | null
    album?: {
      titre: string
      couverture?: string | null
    } | null
  }>
  _count: {
    albums: number
    chansons: number
  }
}

interface ArtisteDetailClientProps {
  initialArtiste: Artiste
  slug: string
}

export default function ArtisteDetailClient({
  initialArtiste,
  slug
}: ArtisteDetailClientProps) {
  const router = useRouter()
  const toast = useToast()
  const { playAlbum, currentTrack, isPlaying, togglePlay } = useMusicPlayer()
  const [artiste, setArtiste] = useState<Artiste | null>(initialArtiste)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'albums' | 'chansons'>('overview')

  useEffect(() => {
    if (!initialArtiste) {
      fetchArtiste()
    }
  }, [slug])

  const fetchArtiste = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/artistes/${slug}`)
      if (!response.ok) {
        if (response.status === 404) {
          toast.error('Artiste non trouvé')
          router.push('/artistes')
          return
        }
        throw new Error('Erreur lors du chargement')
      }
      const data = await response.json()
      setArtiste(data.data)
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement de l\'artiste')
    } finally {
      setLoading(false)
    }
  }

  const handlePlayArtiste = () => {
    if (!artiste) return
    
    // Vérifier si une chanson de cet artiste est en cours de lecture
    const isArtistePlaying = artiste.chansons.some(c => c.id_chanson === currentTrack?.id) && isPlaying
    
    if (isArtistePlaying) {
      togglePlay()
    } else {
      // Charger toutes les chansons de l'artiste qui ont un youtube_url
      const tracks = artiste.chansons
        .filter(c => c.youtube_url)
        .map(c => ({
          id: c.id_chanson,
          titre: c.titre,
          artiste: artiste.nom,
          artisteSlug: artiste.slug,
          slug: c.slug,
          youtube_url: c.youtube_url!,
          image_url: c.album?.couverture || null,
          duree: null,
        }))
      
      if (tracks.length > 0) {
        playAlbum(tracks)
        toast.success(`Lecture de ${tracks.length} chanson${tracks.length > 1 ? 's' : ''} de ${artiste.nom}`)
      } else {
        toast.error('Aucune chanson disponible pour la lecture')
      }
    }
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: artiste?.nom,
        text: `Découvrez ${artiste?.nom} sur JoeLyrics`,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Lien copié dans le presse-papier')
    }
  }

  const isArtistePlaying = artiste?.chansons.some(c => c.id_chanson === currentTrack?.id) && isPlaying

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 mx-auto mb-4"
               style={{ borderColor: 'var(--primary)' }}></div>
          <p className="theme-text-muted">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!artiste) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="text-center">
          <p className="text-2xl mb-4 theme-text">Artiste non trouvé</p>
          <Link href="/artistes" className="theme-text-accent hover:underline">
            Retour aux artistes
          </Link>
        </div>
      </div>
    )
  }

  const popularSongs = artiste.chansons.slice(0, 5)

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      {/* Hero Section */}
      <div className="relative overflow-hidden" style={{ minHeight: '240px' }}>
        {/* Background */}
        <div className="absolute inset-0"
             style={{ background: 'linear-gradient(to bottom, rgba(64,224,208,0.12), var(--bg-page))' }}></div>

        <div className="container mx-auto px-4 py-6 md:py-10 relative">
          <div className="flex items-end gap-4 md:gap-6">
            {/* Artist Photo */}
            <div className="w-24 h-24 md:w-40 md:h-40 lg:w-48 lg:h-48 rounded-full overflow-hidden shadow-2xl flex-shrink-0 border-4"
                 style={{ borderColor: 'rgba(64,224,208,0.2)' }}>
              {artiste.photo ? (
                <img src={artiste.photo} alt={artiste.nom} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center"
                     style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                  <Mic2 className="w-10 h-10 md:w-16 md:h-16 text-white" />
                </div>
              )}
            </div>

            {/* Artist Info */}
            <div className="pb-2 min-w-0">
              <div className="mb-1">
                <span className="text-xs theme-text-muted uppercase tracking-wider">Artiste</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold mb-2 theme-text truncate" style={{ fontFamily: 'Montserrat' }}>
                {artiste.nom}
              </h1>
              <div className="flex items-center gap-3 text-sm theme-text-muted">
                <span>{artiste._count.albums} {artiste._count.albums > 1 ? 'albums' : 'album'}</span>
                <span>•</span>
                <span>{artiste._count.chansons} {artiste._count.chansons > 1 ? 'chansons' : 'chanson'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="theme-header sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={handlePlayArtiste}
              className="px-8 py-3 rounded-full font-semibold flex items-center gap-2 transition-all text-white hover:scale-105 active:scale-95"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              {isArtistePlaying ? (
                <>
                  <Pause size={20} />
                  Pause
                </>
              ) : (
                <>
                  <Play size={20} />
                  Écouter
                </>
              )}
            </button>

            <FavoriteButton
              type="artiste"
              itemId={artiste.id_artiste}
              itemName={artiste.nom}
              className="!p-3"
            />

            <SubscribeButton
              artisteId={artiste.id_artiste}
              artisteNom={artiste.nom}
            />

            <button
              onClick={handleShare}
              className="p-3 rounded-full theme-hover transition-colors"
              title="Partager"
            >
              <svg className="w-5 h-5 theme-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-6 border-b theme-divider mb-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-4 px-2 font-semibold transition-colors relative ${
              activeTab === 'overview'
                ? 'theme-text'
                : 'theme-text-muted hover:theme-text'
            }`}
          >
            Vue d'ensemble
            {activeTab === 'overview' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5"
                   style={{ backgroundColor: 'var(--primary)' }}></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('albums')}
            className={`pb-4 px-2 font-semibold transition-colors relative ${
              activeTab === 'albums'
                ? 'theme-text'
                : 'theme-text-muted hover:theme-text'
            }`}
          >
            Albums ({artiste._count.albums})
            {activeTab === 'albums' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5"
                   style={{ backgroundColor: 'var(--primary)' }}></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('chansons')}
            className={`pb-4 px-2 font-semibold transition-colors relative ${
              activeTab === 'chansons'
                ? 'theme-text'
                : 'theme-text-muted hover:theme-text'
            }`}
          >
            Chansons ({artiste._count.chansons})
            {activeTab === 'chansons' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5"
                   style={{ backgroundColor: 'var(--primary)' }}></div>
            )}
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-12">
            {/* Popular Songs */}
            <section>
              <h2 className="text-2xl font-bold mb-6 theme-text" style={{ fontFamily: 'Montserrat' }}>Titres populaires</h2>
              <div className="space-y-2">
                {popularSongs.map((chanson, index) => (
                  <Link
                    key={chanson.id_chanson}
                    href={`/chansons/${chanson.slug}`}
                    className="flex items-center gap-4 p-3 rounded-lg theme-hover transition-colors group"
                  >
                    <span className="theme-text-muted w-6 text-center">{index + 1}</span>
                    
                    {chanson.album?.couverture ? (
                      <img
                        src={chanson.album.couverture}
                        alt={chanson.titre}
                        className="w-12 h-12 rounded object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded flex items-center justify-center"
                           style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                        <Music2 className="w-6 h-6 text-white" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors truncate">
                        {chanson.titre}
                      </h3>
                      {chanson.album && (
                        <p className="text-sm theme-text-muted truncate">{chanson.album.titre}</p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Biography */}
            {artiste.biographie && (
              <section>
                <h2 className="text-2xl font-bold mb-6 theme-text" style={{ fontFamily: 'Montserrat' }}>À propos</h2>
                <div className="theme-card p-6">
                  <p className="theme-text-muted leading-relaxed whitespace-pre-line">
                    {artiste.biographie}
                  </p>
                </div>
              </section>
            )}

            {/* Social Links */}
            {artiste.liens_sociaux && Object.values(artiste.liens_sociaux).some(Boolean) && (
              <section>
                <h2 className="text-2xl font-bold mb-6 theme-text" style={{ fontFamily: 'Montserrat' }}>Retrouvez-nous sur</h2>
                <div className="flex flex-wrap gap-3">
                  {artiste.liens_sociaux.youtube && (
                    <a
                      href={artiste.liens_sociaux.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg theme-card theme-hover transition-all hover:scale-105"
                      style={{ border: '1px solid rgba(255, 0, 0, 0.3)' }}
                    >
                      <span className="text-red-600 text-xl">▶</span>
                      <span className="theme-text font-medium">YouTube</span>
                    </a>
                  )}
                  {artiste.liens_sociaux.facebook && (
                    <a
                      href={artiste.liens_sociaux.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg theme-card theme-hover transition-all hover:scale-105"
                      style={{ border: '1px solid rgba(59, 89, 152, 0.3)' }}
                    >
                      <span className="text-blue-600 text-xl font-bold">f</span>
                      <span className="theme-text font-medium">Facebook</span>
                    </a>
                  )}
                  {artiste.liens_sociaux.instagram && (
                    <a
                      href={artiste.liens_sociaux.instagram.startsWith('http') ? artiste.liens_sociaux.instagram : `https://instagram.com/${artiste.liens_sociaux.instagram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg theme-card theme-hover transition-all hover:scale-105"
                      style={{ border: '1px solid rgba(225, 48, 108, 0.3)' }}
                    >
                      <Camera size={18} className="text-pink-600" />
                      <span className="theme-text font-medium">Instagram</span>
                    </a>
                  )}
                  {artiste.liens_sociaux.twitter && (
                    <a
                      href={artiste.liens_sociaux.twitter.startsWith('http') ? artiste.liens_sociaux.twitter : `https://twitter.com/${artiste.liens_sociaux.twitter.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg theme-card theme-hover transition-all hover:scale-105"
                      style={{ border: '1px solid rgba(0, 0, 0, 0.3)' }}
                    >
                      <span className="theme-text text-xl font-bold">𝕏</span>
                      <span className="theme-text font-medium">Twitter/X</span>
                    </a>
                  )}
                  {artiste.liens_sociaux.spotify && (
                    <a
                      href={artiste.liens_sociaux.spotify}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg theme-card theme-hover transition-all hover:scale-105"
                      style={{ border: '1px solid rgba(30, 215, 96, 0.3)' }}
                    >
                      <Music2 size={18} className="text-green-600" />
                      <span className="theme-text font-medium">Spotify</span>
                    </a>
                  )}
                  {artiste.liens_sociaux.deezer && (
                    <a
                      href={artiste.liens_sociaux.deezer}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg theme-card theme-hover transition-all hover:scale-105"
                      style={{ border: '1px solid rgba(255, 165, 0, 0.3)' }}
                    >
                      <Headphones size={18} className="text-orange-500" />
                      <span className="theme-text font-medium">Deezer</span>
                    </a>
                  )}
                  {artiste.liens_sociaux.website && (
                    <a
                      href={artiste.liens_sociaux.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg theme-card theme-hover transition-all hover:scale-105"
                      style={{ border: '1px solid rgba(64, 224, 208, 0.3)' }}
                    >
                      <Globe size={18} className="theme-text-accent" />
                      <span className="theme-text font-medium">Site web</span>
                    </a>
                  )}
                </div>
              </section>
            )}

            {/* Recent Albums */}
            {artiste.albums.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold theme-text" style={{ fontFamily: 'Montserrat' }}>Albums récents</h2>
                  {artiste.albums.length > 4 && (
                    <button
                      onClick={() => setActiveTab('albums')}
                      className="theme-text-accent hover:underline text-sm font-medium"
                    >
                      <span className="flex items-center gap-1">Voir tout <ArrowRight size={14} /></span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {artiste.albums.slice(0, 4).map(album => (
                    <Link key={album.id_album} href={`/albums/${album.slug}`}>
                      <div className="group cursor-pointer">
                        <div className="aspect-square rounded-lg mb-3 overflow-hidden relative"
                             style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                          {album.couverture ? (
                            <img
                              src={album.couverture}
                              alt={album.titre}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Disc3 className="w-16 h-16 text-white" />
                            </div>
                          )}
                        </div>
                        <h3 className="font-semibold truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                          {album.titre}
                        </h3>
                        <p className="text-sm theme-text-muted">
                          {album.annee_sortie} • {album._count?.chansons || 0} titres
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'albums' && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {artiste.albums.map(album => (
              <Link key={album.id_album} href={`/albums/${album.slug}`}>
                <div className="group cursor-pointer">
                  <div className="aspect-square rounded-lg mb-3 overflow-hidden relative shadow-lg"
                       style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                    {album.couverture ? (
                      <img src={album.couverture} alt={album.titre} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Disc3 className="w-16 h-16 text-white" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-sm truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {album.titre}
                  </h3>
                  <p className="text-xs theme-text-muted">
                    {album.annee_sortie} • {album._count.chansons} titres
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {activeTab === 'chansons' && (
          <div className="space-y-2">
            {artiste.chansons.map((chanson, index) => (
              <Link
                key={chanson.id_chanson}
                href={`/chansons/${chanson.slug}`}
                className="flex items-center gap-4 p-3 rounded-lg theme-hover transition-colors group"
              >
                <span className="theme-text-faint w-8 text-center text-sm">{index + 1}</span>

                {chanson.album?.couverture ? (
                  <img src={chanson.album.couverture} alt={chanson.titre} className="w-12 h-12 rounded object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded flex items-center justify-center"
                       style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                    <Music2 className="w-6 h-6 text-white" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors truncate">
                    {chanson.titre}
                  </h3>
                  {chanson.album && (
                    <p className="text-sm theme-text-muted truncate">{chanson.album.titre}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
