'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useToast } from '@/lib/toast'
import LyricsDisplay from '@/components/shared/LyricsDisplay'
import LyricsDownloader from '@/components/shared/LyricsDownloader'
import CommentsList from '@/components/comments/CommentsList'
import FavoriteButton from '@/components/shared/FavoriteButton'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import { parseLyrics, lyricsFromJSON } from '@/lib/lyrics-parser'
import { Music2, Mic2, Play, Pause, ListPlus, Sparkles, AlignLeft } from 'lucide-react'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import AddToPlaylistModal from '@/components/modals/AddToPlaylistModal'

interface Chanson {
  id_chanson: number
  slug: string
  titre: string
  duree?: string | null
  youtube_url?: string | null
  est_single: boolean
  lyrics_synchronises?: string | null
  artiste: {
    id_artiste: number
    nom: string
    slug: string
    photo?: string | null
  }
  album?: {
    id_album: number
    titre: string
    slug: string
    couverture?: string | null
    annee_sortie: number
  } | null
}

interface ChansonDetailClientProps {
  initialChanson: Chanson
  slug: string
}

export default function ChansonDetailClient({
  initialChanson,
  slug
}: ChansonDetailClientProps) {
  const router = useRouter()
  const toast = useToast()
  const { playTrack, currentTrack, isPlaying, togglePlay } = useMusicPlayer()
  const [chanson, setChanson] = useState<Chanson | null>(initialChanson)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'lyrics' | 'about' | 'comments'>('lyrics')
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false)

  useEffect(() => {
    if (!initialChanson) {
      fetchChanson()
    }
  }, [slug])

  const fetchChanson = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/chansons/${slug}`)
      if (!response.ok) {
        if (response.status === 404) {
          toast.error('Chanson non trouvée')
          router.push('/chansons')
          return
        }
        throw new Error('Erreur lors du chargement')
      }
      const data = await response.json()
      setChanson(data.data)
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement de la chanson')
    } finally {
      setLoading(false)
    }
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: chanson?.titre,
        text: `Écoutez "${chanson?.titre}" de ${chanson?.artiste.nom}`,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Lien copié dans le presse-papier')
    }
  }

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

  if (!chanson) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="text-center">
          <p className="text-2xl mb-4 theme-text">Chanson non trouvée</p>
          <Link href="/chansons" className="theme-text-accent hover:underline">
            Retour aux chansons
          </Link>
        </div>
      </div>
    )
  }

  const lyrics = (() => {
    if (!chanson.lyrics_synchronises) return []
    
    // Les paroles sont stockées en JSON dans la DB
    try {
      const parsed = JSON.parse(chanson.lyrics_synchronises)
      if (Array.isArray(parsed)) {
        // Vérifier que les objets ont la bonne structure
        if (parsed.length > 0 && 'text' in parsed[0]) {
          return parsed
        }
      }
    } catch (e) {
      console.error('Erreur parsing JSON lyrics:', e)
    }
    
    // Fallback : parser comme texte brut
    try {
      return parseLyrics(chanson.lyrics_synchronises).lines
    } catch (e) {
      console.error('Erreur parsing lyrics:', e)
      return []
    }
  })()

  const hasLyrics = lyrics.length > 0
  const hasTimestamps = lyrics.some((l: any) => l.timestamp !== -1)

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      {/* Hero Section */}
      <div className="relative py-6 lg:py-16" style={{ background: 'linear-gradient(to bottom, var(--bg-surface), var(--bg-page))' }}>
        <div className="container mx-auto px-4">
          {/* Mobile hero : cover petite + infos côte à côte */}
          <div className="flex lg:hidden gap-4 items-center mb-4">
            <div className="w-24 h-24 flex-shrink-0 rounded-xl shadow-xl overflow-hidden">
              <ImageWithFallback
                src={chanson.album?.couverture}
                alt={chanson.titre}
                type="chanson"
                className="w-full h-full object-cover"
                iconSize={40}
              />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs theme-text-muted uppercase tracking-wider">{chanson.est_single ? 'Single' : 'Chanson'}</span>
              <h1 className="text-xl font-bold theme-text leading-tight" style={{ fontFamily: 'Montserrat' }}>{chanson.titre}</h1>
              <Link href={`/artistes/${chanson.artiste.slug}`} className="text-sm theme-text-accent hover:opacity-80 transition">{chanson.artiste.nom}</Link>
              {chanson.album && <p className="text-xs theme-text-muted truncate">{chanson.album.titre} ({chanson.album.annee_sortie})</p>}
            </div>
          </div>

          {/* Desktop hero : layout original */}
          <div className="hidden lg:flex flex-row gap-8 items-start">
            {/* Cover Art */}
            <div className="w-80 flex-shrink-0">
              <div className="aspect-square rounded-2xl shadow-2xl overflow-hidden">
                <ImageWithFallback
                  src={chanson.album?.couverture}
                  alt={chanson.titre}
                  type="chanson"
                  className="w-full h-full object-cover"
                  iconSize={128}
                />
              </div>
            </div>

            {/* Song Info */}
            <div className="flex-1">
              <div className="mb-4">
                <span className="text-sm theme-text-muted uppercase tracking-wider">
                  {chanson.est_single ? 'Single' : 'Chanson'}
                </span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold mb-4 theme-text" style={{ fontFamily: 'Montserrat' }}>
                {chanson.titre}
              </h1>
              <div className="flex items-center gap-4 mb-6">
                <Link href={`/artistes/${chanson.artiste.slug}`}>
                  <div className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                    <div className="w-12 h-12 rounded-full overflow-hidden">
                      <ImageWithFallback src={chanson.artiste.photo} alt={chanson.artiste.nom} type="artiste" className="w-full h-full object-cover" iconSize={24} />
                    </div>
                    <span className="text-xl font-semibold theme-text">{chanson.artiste.nom}</span>
                  </div>
                </Link>
              </div>
              {chanson.album && (
                <Link href={`/albums/${chanson.album.slug}`} className="inline-flex items-center gap-2 theme-text-muted hover:theme-text transition-colors mb-6">
                  <span>De l'album</span>
                  <span className="font-semibold">{chanson.album.titre}</span>
                  <span className="theme-text-faint">({chanson.album.annee_sortie})</span>
                </Link>
              )}
              {chanson.duree && <div className="text-sm theme-text-muted mb-8">Durée : {chanson.duree}</div>}
            </div>
          </div>

          {/* Action Buttons — mobile compact */}
          <div className="flex flex-wrap gap-2">
                {chanson.youtube_url && (
                  <button
                    onClick={() => {
                      if (currentTrack?.id === chanson.id_chanson) {
                        togglePlay()
                      } else {
                        playTrack({
                          id: chanson.id_chanson,
                          titre: chanson.titre,
                          artiste: chanson.artiste.nom,
                          artisteSlug: chanson.artiste.slug,
                          slug: chanson.slug,
                          youtube_url: chanson.youtube_url ?? '',
                          image_url: chanson.album?.couverture || null,
                          duree: chanson.duree,
                        })
                      }
                    }}
                    className="px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-sm sm:text-base font-semibold flex items-center gap-2 transition-all text-white hover:scale-105 active:scale-95"
                    style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
                  >
                    {currentTrack?.id === chanson.id_chanson && isPlaying ? (
                      <>
                        <Pause size={18} />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play size={18} />
                        <span>Écouter</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  onClick={() => setIsPlaylistModalOpen(true)}
                  className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-sm sm:text-base font-semibold flex items-center gap-2 transition-all theme-card theme-hover"
                  title="Ajouter à une playlist"
                >
                  <ListPlus size={18} className="theme-text" />
                  <span className="theme-text hidden sm:inline">Playlist</span>
                </button>

                <FavoriteButton
                  type="chanson"
                  itemId={chanson.id_chanson}
                  itemName={chanson.titre}
                  className="!p-2.5 sm:!p-3"
                />

                <button
                  onClick={handleShare}
                  className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-sm sm:text-base font-semibold flex items-center gap-2 transition-colors theme-card theme-hover"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  <span className="hidden sm:inline">Partager</span>
                </button>
              </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="container mx-auto px-4 py-4 lg:py-8">
        <div className="flex gap-3 sm:gap-4 lg:gap-6 border-b theme-divider mb-4 lg:mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('lyrics')}
            className={`pb-3 sm:pb-4 px-2 text-sm sm:text-base font-semibold transition-colors relative whitespace-nowrap ${
              activeTab === 'lyrics'
                ? 'theme-text'
                : 'theme-text-muted hover:theme-text'
            }`}
          >
            Paroles
            {activeTab === 'lyrics' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5"
                   style={{ backgroundColor: 'var(--primary)' }}></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`pb-3 sm:pb-4 px-2 text-sm sm:text-base font-semibold transition-colors relative whitespace-nowrap ${
              activeTab === 'about'
                ? 'theme-text'
                : 'theme-text-muted hover:theme-text'
            }`}
          >
            À propos
            {activeTab === 'about' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5"
                   style={{ backgroundColor: 'var(--primary)' }}></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('comments')}
            className={`pb-3 sm:pb-4 px-2 text-sm sm:text-base font-semibold transition-colors relative whitespace-nowrap ${
              activeTab === 'comments'
                ? 'theme-text'
                : 'theme-text-muted hover:theme-text'
            }`}
          >
            Commentaires
            {activeTab === 'comments' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5"
                   style={{ backgroundColor: 'var(--primary)' }}></div>
            )}
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'lyrics' && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Colonne paroles (3/5) */}
            <div className="lg:col-span-3">
              {hasLyrics ? (
                <div className="theme-card rounded-2xl overflow-hidden">
                  {/* En-tête de la section paroles */}
                  <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b theme-divider">
                    <h2 className="font-bold text-base sm:text-lg theme-text" style={{ fontFamily: 'Montserrat' }}>
                      Paroles
                    </h2>
                    {/* Badge synchronisé ou non */}
                    {hasTimestamps ? (
                      <span className="flex items-center gap-1 text-xs px-3 py-1 rounded-full font-medium"
                            style={{ background: 'rgba(64,224,208,0.12)', color: 'var(--primary-text)' }}>
                        <Sparkles size={14} />
                        Synchronisées
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs theme-text-muted">
                        <AlignLeft size={14} />
                        Sans synchronisation
                      </span>
                    )}
                  </div>

                  {/* Paroles */}
                  {chanson.youtube_url && hasTimestamps ? (
                    // Mode synchronisé — utilise le contexte global
                    <LyricsDisplay lyrics={lyrics} chanson={chanson} />
                  ) : (
                    // Mode texte brut (pas de timestamps ou pas d'URL YouTube)
                    <div className="p-4 sm:p-6">
                      {!hasTimestamps && hasLyrics && (
                        <div className="flex items-center gap-2 mb-4 px-3 sm:px-4 py-2 sm:py-3 rounded-xl theme-text-muted text-xs sm:text-sm"
                             style={{ background: 'var(--bg-surface)' }}>
                          <AlignLeft size={14} className="flex-shrink-0" />
                          <span>Synchronisation non disponible pour cette chanson</span>
                        </div>
                      )}
                      <div className="space-y-2 sm:space-y-3 max-h-[50vh] md:max-h-[600px] overflow-y-auto lyrics-scroll">
                        {lyrics.map((line: any, i: number) => (
                          <p key={i}
                             className={`text-base sm:text-lg leading-relaxed transition-colors
                                         ${line.text === '' ? 'my-2' : 'theme-text'}`}>
                            {line.text || '\u00A0'}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                // Aucune parole
                <div className="theme-card rounded-2xl p-8 sm:p-16 text-center">
                  <Music2 size={48} className="mx-auto mb-4 theme-text-muted sm:w-16 sm:h-16" />
                  <h3 className="text-lg sm:text-xl font-bold theme-text mb-2">
                    Paroles non disponibles
                  </h3>
                  <p className="theme-text-muted text-sm">
                    Les paroles de cette chanson n'ont pas encore été ajoutées.
                  </p>
                </div>
              )}
            </div>

            {/* Colonne droite : téléchargement + infos (2/5) */}
            <div className="lg:col-span-2 space-y-6">
              {hasLyrics && (
                <LyricsDownloader
                  chansonId={chanson.id_chanson}
                  chansonTitre={chanson.titre}
                  hasLyrics={true}
                />
              )}

              {/* Détails de la chanson */}
              <div className="theme-card rounded-2xl p-4 sm:p-6">
                <h3 className="font-bold text-base sm:text-lg theme-text mb-4">Détails</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs theme-text-muted mb-1">Artiste</p>
                    <Link
                      href={`/artistes/${chanson.artiste.slug}`}
                      className="font-semibold theme-text hover:text-[var(--primary-text)] transition"
                    >
                      {chanson.artiste.nom}
                    </Link>
                  </div>

                  {chanson.album && (
                    <div>
                      <p className="text-xs theme-text-muted mb-1">Album</p>
                      <Link
                        href={`/albums/${chanson.album.slug}`}
                        className="font-semibold theme-text hover:text-[var(--primary-text)] transition"
                      >
                        {chanson.album.titre}
                      </Link>
                    </div>
                  )}

                  {chanson.duree && (
                    <div>
                      <p className="text-xs theme-text-muted mb-1">Durée</p>
                      <p className="font-semibold theme-text">{chanson.duree}</p>
                    </div>
                  )}

                  <div>
                    <p className="text-xs theme-text-muted mb-1">Type</p>
                    <p className="font-semibold theme-text">
                      {chanson.est_single ? 'Single' : 'Titre d\'album'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="space-y-4 sm:space-y-6">
            {/* Song Details */}
            <div className="theme-surface rounded-xl p-4">
              <h2 className="text-lg sm:text-xl font-bold mb-4 theme-text">Détails de la chanson</h2>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <p className="theme-text-faint text-xs mb-1">Artiste</p>
                  <Link
                    href={`/artistes/${chanson.artiste.slug}`}
                    className="text-base font-semibold theme-text hover:text-[var(--primary-text)] transition-colors"
                  >
                    {chanson.artiste.nom}
                  </Link>
                </div>

                {chanson.album && (
                  <div>
                    <p className="theme-text-faint text-xs mb-1">Album</p>
                    <Link
                      href={`/albums/${chanson.album.slug}`}
                      className="text-base font-semibold theme-text hover:text-[var(--primary-text)] transition-colors"
                    >
                      {chanson.album.titre}
                    </Link>
                  </div>
                )}

                {chanson.album && (
                  <div>
                    <p className="theme-text-faint text-xs mb-1">Année</p>
                    <p className="text-base font-semibold theme-text">{chanson.album.annee_sortie}</p>
                  </div>
                )}

                {chanson.duree && (
                  <div>
                    <p className="theme-text-faint text-xs mb-1">Durée</p>
                    <p className="text-base font-semibold theme-text">{chanson.duree}</p>
                  </div>
                )}

                <div>
                  <p className="theme-text-faint text-xs mb-1">Type</p>
                  <p className="text-base font-semibold theme-text">
                    {chanson.est_single ? 'Single' : "Titre d'album"}
                  </p>
                </div>
              </div>
            </div>

            {/* Credits */}
            <div className="theme-surface rounded-xl p-4">
              <h2 className="text-lg sm:text-xl font-bold mb-3 theme-text">Crédits</h2>
              <p className="theme-text-muted text-xs sm:text-sm">
                Informations de crédits à venir…
              </p>
            </div>
          </div>
        )}

        {activeTab === 'comments' && (
          <CommentsList chansonId={chanson.id_chanson} />
        )}
      </div>

      {/* Modal Ajouter à une playlist */}
      <AddToPlaylistModal
        isOpen={isPlaylistModalOpen}
        onClose={() => setIsPlaylistModalOpen(false)}
        chansonId={chanson.id_chanson}
        chansonTitre={chanson.titre}
      />
    </div>
  )
}
