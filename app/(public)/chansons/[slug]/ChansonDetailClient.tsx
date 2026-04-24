'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useToast } from '@/lib/toast'
import LyricsPlayer from '@/components/shared/LyricsPlayer'
import LyricsDownloader from '@/components/shared/LyricsDownloader'
import CommentsList from '@/components/comments/CommentsList'
import FavoriteButton from '@/components/shared/FavoriteButton'

interface Chanson {
  id_chanson: number
  slug: string
  titre: string
  duree?: string | null
  youtube_url?: string | null
  est_single: boolean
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
  paroles?: {
    id_parole: number
    contenu_json: any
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
  const [chanson, setChanson] = useState<Chanson | null>(initialChanson)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'lyrics' | 'about' | 'comments'>('lyrics')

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

  const lyrics = chanson.paroles?.contenu_json || []
  const hasLyrics = lyrics.length > 0

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      {/* Hero Section */}
      <div className="relative py-16" style={{ background: 'linear-gradient(to bottom, var(--bg-surface), var(--bg-page))' }}>
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Cover Art */}
            <div className="w-full md:w-80 flex-shrink-0">
              <div className="aspect-square rounded-2xl shadow-2xl overflow-hidden"
                   style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                {chanson.album?.couverture ? (
                  <img
                    src={chanson.album.couverture}
                    alt={chanson.titre}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-white text-8xl">🎵</span>
                  </div>
                )}
              </div>
            </div>

            {/* Song Info */}
            <div className="flex-1">
              <div className="mb-4">
                <span className="text-sm theme-text-muted uppercase tracking-wider">
                  {chanson.est_single ? 'Single' : 'Chanson'}
                </span>
              </div>
              
              <h1 className="text-5xl md:text-6xl font-bold mb-6 theme-text" style={{ fontFamily: 'Montserrat' }}>
                {chanson.titre}
              </h1>

              <div className="flex items-center gap-4 mb-6">
                <Link href={`/artistes/${chanson.artiste.slug}`}>
                  <div className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                    {chanson.artiste.photo ? (
                      <img
                        src={chanson.artiste.photo}
                        alt={chanson.artiste.nom}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full flex items-center justify-center"
                           style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                        <span className="text-white text-xl">🎤</span>
                      </div>
                    )}
                    <span className="text-xl font-semibold theme-text">{chanson.artiste.nom}</span>
                  </div>
                </Link>
              </div>

              {chanson.album && (
                <Link
                  href={`/albums/${chanson.album.slug}`}
                  className="inline-flex items-center gap-2 theme-text-muted hover:theme-text transition-colors mb-6"
                >
                  <span>De l'album</span>
                  <span className="font-semibold">{chanson.album.titre}</span>
                  <span className="theme-text-faint">({chanson.album.annee_sortie})</span>
                </Link>
              )}

              {chanson.duree && (
                <div className="text-sm theme-text-muted mb-8">
                  Durée : {chanson.duree}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4">
                {chanson.youtube_url && (
                  <a
                    href={chanson.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-8 py-3 bg-red-600 hover:bg-red-700 rounded-full font-semibold flex items-center gap-2 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                    Écouter sur YouTube
                  </a>
                )}

                <FavoriteButton
                  type="chanson"
                  itemId={chanson.id_chanson}
                  itemName={chanson.titre}
                  className="!p-3"
                />

                <button
                  onClick={handleShare}
                  className="px-6 py-3 rounded-full font-semibold flex items-center gap-2 transition-colors theme-card theme-hover"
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

      {/* Tabs */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-6 border-b theme-divider mb-8">
          <button
            onClick={() => setActiveTab('lyrics')}
            className={`pb-4 px-2 font-semibold transition-colors relative ${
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
            className={`pb-4 px-2 font-semibold transition-colors relative ${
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
            className={`pb-4 px-2 font-semibold transition-colors relative ${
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
          <div className="space-y-8">
            {hasLyrics && chanson.youtube_url ? (
              <LyricsPlayer
                youtubeUrl={chanson.youtube_url}
                lyrics={lyrics}
                titre={chanson.titre}
                artiste={chanson.artiste.nom}
              />
            ) : hasLyrics ? (
              <div className="bg-gray-800/30 rounded-lg p-8">
                <h2 className="text-2xl font-bold mb-6">Paroles</h2>
                <div className="space-y-4 text-gray-300 leading-relaxed">
                  {lyrics.map((line: any, index: number) => (
                    <p key={index} className="text-lg">
                      {line.text}
                    </p>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-gray-800/30 rounded-lg p-12 text-center">
                <div className="text-6xl mb-4">🎵</div>
                <h3 className="text-2xl font-bold mb-2">Paroles non disponibles</h3>
                <p className="text-gray-400 mb-6">
                  Les paroles de cette chanson n'ont pas encore été ajoutées.
                </p>
                {chanson.youtube_url && (
                  <a
                    href={chanson.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                    Écouter sur YouTube
                  </a>
                )}
              </div>
            )}

            {hasLyrics && (
              <LyricsDownloader
                chansonId={chanson.id_chanson}
                chansonTitre={chanson.titre}
                hasLyrics={true}
              />
            )}
          </div>
        )}

        {activeTab === 'about' && (
          <div className="space-y-8">
            {/* Song Details */}
            <div className="bg-gray-800/30 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-6">Détails de la chanson</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Artiste</p>
                  <Link
                    href={`/artistes/${chanson.artiste.slug}`}
                    className="text-lg font-semibold hover:text-blue-400 transition-colors"
                  >
                    {chanson.artiste.nom}
                  </Link>
                </div>

                {chanson.album && (
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Album</p>
                    <Link
                      href={`/albums/${chanson.album.slug}`}
                      className="text-lg font-semibold hover:text-blue-400 transition-colors"
                    >
                      {chanson.album.titre}
                    </Link>
                  </div>
                )}

                {chanson.album && (
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Année de sortie</p>
                    <p className="text-lg font-semibold">{chanson.album.annee_sortie}</p>
                  </div>
                )}

                {chanson.duree && (
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Durée</p>
                    <p className="text-lg font-semibold">{chanson.duree}</p>
                  </div>
                )}

                <div>
                  <p className="text-gray-400 text-sm mb-1">Type</p>
                  <p className="text-lg font-semibold">
                    {chanson.est_single ? 'Single' : 'Titre d\'album'}
                  </p>
                </div>

                {chanson.youtube_url && (
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Disponible sur</p>
                    <a
                      href={chanson.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-lg font-semibold text-red-500 hover:text-red-400 transition-colors flex items-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                      </svg>
                      YouTube
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Credits */}
            <div className="bg-gray-800/30 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Crédits</h2>
              <p className="text-gray-400">
                Informations de crédits à venir...
              </p>
            </div>
          </div>
        )}

        {activeTab === 'comments' && (
          <CommentsList chansonId={chanson.id_chanson} />
        )}
      </div>
    </div>
  )
}
