'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useToast } from '@/lib/toast'
import ChansonCard from '@/components/shared/ChansonCard'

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
  const [album, setAlbum] = useState<Album | null>(initialAlbum)
  const [loading, setLoading] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)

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
    // TODO: Implémenter l'ajout/retrait des favoris
    setIsFavorite(!isFavorite)
    toast.success(isFavorite ? 'Retiré des favoris' : 'Ajouté aux favoris')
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
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!album) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl mb-4">Album non trouvé</p>
          <Link href="/albums" className="text-blue-400 hover:text-blue-300">
            Retour aux albums
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black text-white">
      {/* Hero Section */}
      <div className="relative">
        {/* Background blur effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-transparent h-96"></div>
        
        <div className="container mx-auto px-4 py-12 relative">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Album Cover */}
            <div className="w-full md:w-80 flex-shrink-0">
              <div className="aspect-square bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-2xl overflow-hidden group">
                {album.couverture ? (
                  <img
                    src={album.couverture}
                    alt={album.titre}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-white text-8xl">💿</span>
                  </div>
                )}
              </div>
            </div>

            {/* Album Info */}
            <div className="flex-1">
              <div className="mb-4">
                <span className="text-sm text-gray-400 uppercase tracking-wider">Album</span>
              </div>
              
              <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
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
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xl">🎤</span>
                      </div>
                    )}
                    <span className="text-xl font-semibold">{album.artiste.nom}</span>
                  </div>
                </Link>
              </div>

              <div className="flex items-center gap-6 text-sm text-gray-400 mb-8">
                <span>{album.annee_sortie}</span>
                <span>•</span>
                <span>{album._count.chansons} {album._count.chansons > 1 ? 'chansons' : 'chanson'}</span>
                <span>•</span>
                <span>{calculateTotalDuration()}</span>
              </div>

              {album.description && (
                <p className="text-gray-300 mb-8 max-w-2xl leading-relaxed">
                  {album.description}
                </p>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4">
                <button className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-full font-semibold flex items-center gap-2 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                  Écouter
                </button>

                <button
                  onClick={handleToggleFavorite}
                  className={`px-6 py-3 rounded-full font-semibold flex items-center gap-2 transition-colors ${
                    isFavorite
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  <svg className="w-5 h-5" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  {isFavorite ? 'Favori' : 'Ajouter'}
                </button>

                <button
                  onClick={handleShare}
                  className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-full font-semibold flex items-center gap-2 transition-colors"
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
        <h2 className="text-2xl font-bold mb-6">Liste des chansons</h2>
        
        {album.chansons.length === 0 ? (
          <div className="bg-gray-800 rounded-lg p-8 text-center">
            <p className="text-gray-400">Aucune chanson dans cet album pour le moment</p>
          </div>
        ) : (
          <div className="bg-gray-800/50 rounded-lg overflow-hidden">
            {album.chansons
              .sort((a, b) => (a.numero_piste || 0) - (b.numero_piste || 0))
              .map((chanson, index) => (
                <Link
                  key={chanson.id_chanson}
                  href={`/chansons/${chanson.slug}`}
                  className="flex items-center gap-4 p-4 hover:bg-gray-700/50 transition-colors border-b border-gray-700 last:border-b-0 group"
                >
                  <span className="text-gray-400 w-8 text-center font-medium">
                    {chanson.numero_piste || index + 1}
                  </span>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold group-hover:text-blue-400 transition-colors truncate">
                      {chanson.titre}
                    </h3>
                    <p className="text-sm text-gray-400">{album.artiste.nom}</p>
                  </div>

                  {chanson.youtube_url && (
                    <div className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                      </svg>
                    </div>
                  )}

                  {chanson.duree && (
                    <span className="text-gray-400 text-sm">{chanson.duree}</span>
                  )}
                </Link>
              ))}
          </div>
        )}
      </div>

      {/* More from Artist */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Plus de {album.artiste.nom}</h2>
          <Link
            href={`/artistes/${album.artiste.slug}`}
            className="text-blue-400 hover:text-blue-300 text-sm font-medium"
          >
            Voir tout →
          </Link>
        </div>
        
        <div className="text-gray-400 text-center py-8">
          <p>Chargement des autres albums...</p>
        </div>
      </div>
    </div>
  )
}
