'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useToast } from '@/lib/toast'
import FavoriteButton from '@/components/shared/FavoriteButton'

interface Artiste {
  id_artiste: number
  slug: string
  nom: string
  biographie?: string | null
  photo?: string | null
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
      <div className="relative h-96 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0"
             style={{ background: 'linear-gradient(to bottom, rgba(64,224,208,0.12), var(--bg-page))' }}></div>
        
        <div className="container mx-auto px-4 h-full flex items-end pb-8 relative">
          <div className="flex items-end gap-6">
            {/* Artist Photo */}
            <div className="w-48 h-48 rounded-full overflow-hidden shadow-2xl flex-shrink-0 border-4"
                 style={{ borderColor: 'rgba(64,224,208,0.2)' }}>
              {artiste.photo ? (
                <img
                  src={artiste.photo}
                  alt={artiste.nom}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center"
                     style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                  <span className="text-white text-6xl">🎤</span>
                </div>
              )}
            </div>

            {/* Artist Info */}
            <div className="pb-4">
              <div className="mb-2">
                <span className="text-sm theme-text-muted uppercase tracking-wider">Artiste</span>
              </div>
              <h1 className="text-6xl md:text-7xl font-bold mb-4 theme-text" style={{ fontFamily: 'Montserrat' }}>
                {artiste.nom}
              </h1>
              <div className="flex items-center gap-4 text-sm theme-text-muted">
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
            <button className="px-8 py-3 rounded-full font-semibold flex items-center gap-2 transition-colors text-white"
                    style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
              Écouter
            </button>

            <FavoriteButton
              type="artiste"
              itemId={artiste.id_artiste}
              itemName={artiste.nom}
              className="!p-3"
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
                        <span className="text-white">🎵</span>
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

                    {chanson.youtube_url && (
                      <div className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                        </svg>
                      </div>
                    )}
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
                      Voir tout →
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
                              <span className="text-white text-4xl">💿</span>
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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {artiste.albums.map(album => (
              <Link key={album.id_album} href={`/albums/${album.slug}`}>
                <div className="group cursor-pointer">
                  <div className="aspect-square bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mb-3 overflow-hidden relative shadow-lg">
                    {album.couverture ? (
                      <img
                        src={album.couverture}
                        alt={album.titre}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-white text-5xl">💿</span>
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold truncate group-hover:text-blue-400 transition-colors">
                    {album.titre}
                  </h3>
                  <p className="text-sm text-gray-400">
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
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-800/50 transition-colors group"
              >
                <span className="text-gray-400 w-8 text-center">{index + 1}</span>
                
                {chanson.album?.couverture ? (
                  <img
                    src={chanson.album.couverture}
                    alt={chanson.titre}
                    className="w-14 h-14 rounded object-cover"
                  />
                ) : (
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-purple-500 rounded flex items-center justify-center">
                    <span className="text-white text-xl">🎵</span>
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold group-hover:text-blue-400 transition-colors truncate">
                    {chanson.titre}
                  </h3>
                  {chanson.album && (
                    <p className="text-sm text-gray-400 truncate">{chanson.album.titre}</p>
                  )}
                </div>

                {chanson.youtube_url && (
                  <div className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
