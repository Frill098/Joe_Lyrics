'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Heart, ListMusic, Music2, Mic2, Play, Pause, Plus,
  Globe, Lock, MoreHorizontal, Trash2, Pencil
} from 'lucide-react'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import { useToast } from '@/lib/toast'

type LibTab = 'playlists' | 'chansons' | 'artistes'

export default function BibliothequePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const toast = useToast()
  const { playTrack, playAlbum, currentTrack, isPlaying, togglePlay } = useMusicPlayer()

  const [activeTab, setActiveTab] = useState<LibTab>('playlists')
  const [playlists, setPlaylists] = useState<any[]>([])
  const [favChansons, setFavChansons] = useState<any[]>([])
  const [favArtistes, setFavArtistes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
    else if (status === 'authenticated') fetchAll()
  }, [status])

  const fetchAll = async () => {
    setLoading(true)
    const uid = session?.user?.id
    const [fCRes, fARes] = await Promise.all([
      fetch(`/api/favoris?utilisateur_id=${uid}&type_cible=chanson`),
      fetch(`/api/favoris?utilisateur_id=${uid}&type_cible=artiste`),
    ])
    const [fCData, fAData] = await Promise.all([
      fCRes.json(), fARes.json()
    ])
    setPlaylists([]) // TODO: Implement playlists API
    setFavChansons(fCData.data || [])
    setFavArtistes(fAData.data || [])
    setLoading(false)
  }

  const handleRemoveFav = async (idCible: number, typeCible: 'chanson' | 'artiste') => {
    const params = new URLSearchParams({
      utilisateur_id: String(session?.user?.id),
      id_cible: String(idCible),
      type_cible: typeCible,
    })
    const res = await fetch(`/api/favoris?${params}`, { method: 'DELETE' })
    if (res.ok) {
      if (typeCible === 'chanson') setFavChansons(p => p.filter(f => f.id_cible !== idCible))
      else setFavArtistes(p => p.filter(f => f.id_cible !== idCible))
      toast.success('Retiré des favoris')
    }
  }

  const playAllFavChansons = () => {
    const tracks = favChansons
      .filter(f => f.chanson?.youtube_url)
      .map(f => ({
        id: f.id_cible,
        titre: f.chanson.titre,
        artiste: f.chanson.artiste.nom,
        artisteSlug: f.chanson.artiste.slug,
        slug: f.chanson.slug,
        youtube_url: f.chanson.youtube_url,
        image_url: f.chanson.image_url,
        duree: f.chanson.duree,
      }))
    if (tracks.length) playAlbum(tracks)
  }

  return (
    <div className="min-h-screen pb-32" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="max-w-6xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold theme-text" style={{ fontFamily: 'Montserrat' }}>
            Bibliothèque
          </h1>
          {activeTab === 'chansons' && favChansons.length > 0 && (
            <button
              onClick={playAllFavChansons}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-white
                         font-semibold hover:opacity-90 active:scale-95 transition-all"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              <Play size={18} /> Tout lire
            </button>
          )}
        </div>

        {/* Onglets */}
        <div className="flex gap-2 mb-8">
          {([
            { id: 'playlists', label: 'Playlists', icon: ListMusic, count: playlists.length },
            { id: 'chansons',  label: 'Titres aimés', icon: Heart,    count: favChansons.length },
            { id: 'artistes',  label: 'Artistes',  icon: Mic2,     count: favArtistes.length },
          ] as const).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold
                          transition-all ${activeTab === tab.id
                            ? 'text-white'
                            : 'theme-text-muted theme-hover'}`}
              style={activeTab === tab.id
                ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }
                : {}}
            >
              <tab.icon size={16} />
              {tab.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full
                                ${activeTab === tab.id ? 'bg-white/20' : 'bg-[var(--bg-surface-2)]'}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* ── PLAYLISTS ── */}
        {activeTab === 'playlists' && (
          <EmptyState
            icon={<ListMusic size={64} className="mx-auto mb-4 theme-text-muted" />}
            title="Aucune playlist"
            description="Les playlists seront bientôt disponibles"
          />
        )}

        {/* ── TITRES AIMÉS ── */}
        {activeTab === 'chansons' && (
          <>
            {favChansons.length > 0 && (
              <div className="grid theme-text-faint text-xs uppercase tracking-wider
                              px-4 pb-3 border-b theme-divider mb-2"
                   style={{ gridTemplateColumns: '2rem 1fr auto 2rem' }}>
                <span>#</span>
                <span>Titre</span>
                <span className="text-right">Durée</span>
                <span></span>
              </div>
            )}

            {loading ? (
              <TrackSkeleton />
            ) : favChansons.length === 0 ? (
              <EmptyState
                icon={<Heart size={64} className="mx-auto mb-4 theme-text-muted" />}
                title="Aucun titre aimé"
                description="Appuyez sur le cœur d'une chanson pour l'ajouter ici"
                action={{ label: 'Explorer les chansons', href: '/chansons' }}
              />
            ) : (
              <div className="space-y-1">
                {favChansons.map((fav, index) => (
                  <FavTrackRow
                    key={fav.id_favori}
                    fav={fav}
                    index={index}
                    isCurrent={currentTrack?.id === fav.id_cible}
                    isPlaying={isPlaying}
                    onPlay={() => fav.chanson?.youtube_url && playTrack({
                      id: fav.id_cible,
                      titre: fav.chanson.titre,
                      artiste: fav.chanson.artiste.nom,
                      artisteSlug: fav.chanson.artiste.slug,
                      slug: fav.chanson.slug,
                      youtube_url: fav.chanson.youtube_url,
                      image_url: fav.chanson.image_url,
                      duree: fav.chanson.duree,
                    })}
                    onTogglePlay={togglePlay}
                    onRemove={() => handleRemoveFav(fav.id_cible, 'chanson')}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* ── ARTISTES SUIVIS ── */}
        {activeTab === 'artistes' && (
          <>
            {loading ? (
              <ArtistSkeleton />
            ) : favArtistes.length === 0 ? (
              <EmptyState
                icon={<Mic2 size={64} className="mx-auto mb-4 theme-text-muted" />}
                title="Aucun artiste suivi"
                description="Suivez vos artistes gospel préférés"
                action={{ label: 'Découvrir les artistes', href: '/artistes' }}
              />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {favArtistes.map(fav => (
                  <div key={fav.id_favori} className="text-center group">
                    <Link href={`/artistes/${fav.artiste?.slug}`}>
                      <div className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-3
                                      ring-2 ring-transparent group-hover:ring-teal-500 transition-all"
                           style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                        {fav.artiste?.photo
                          ? <img src={fav.artiste.photo} className="w-full h-full object-cover" alt={fav.artiste.nom} />
                          : <Mic2 size={32} className="text-white m-auto mt-8" />}
                      </div>
                      <p className="font-semibold text-sm theme-text
                                    group-hover:text-[var(--primary-text)] transition truncate">
                        {fav.artiste?.nom}
                      </p>
                      <p className="text-xs theme-text-muted mt-0.5">Artiste</p>
                    </Link>
                    <button
                      onClick={() => handleRemoveFav(fav.id_cible, 'artiste')}
                      className="mt-2 text-xs theme-text-faint hover:text-red-400 transition"
                    >
                      Se désabonner
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

// ── Sous-composants ──

function FavTrackRow({ fav, index, isCurrent, isPlaying, onPlay, onTogglePlay, onRemove }: any) {
  const [showMenu, setShowMenu] = useState(false)
  return (
    <div
      className={`group grid items-center gap-4 px-4 py-2 rounded-lg theme-hover
                  transition-colors cursor-pointer select-none
                  ${isCurrent ? 'bg-teal-500/10' : ''}`}
      style={{ gridTemplateColumns: '2rem 1fr auto 2rem' }}
      onClick={isCurrent ? onTogglePlay : onPlay}
    >
      {/* Numéro / Play */}
      <div className="text-center">
        <span className={`text-sm ${isCurrent ? 'text-teal-400' : 'theme-text-faint'}
                          group-hover:hidden`}>
          {isCurrent && isPlaying ? '▶' : index + 1}
        </span>
        <Play size={14} className="hidden group-hover:block mx-auto theme-text-accent" />
      </div>
      {/* Infos */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0"
             style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
          {fav.chanson?.image_url
            ? <img src={fav.chanson.image_url} className="w-full h-full object-cover" alt="" />
            : <Music2 size={16} className="text-white m-auto mt-3" />}
        </div>
        <div className="min-w-0">
          <p className={`font-semibold text-sm truncate ${isCurrent ? 'text-teal-400' : 'theme-text'}`}>
            {fav.chanson?.titre}
          </p>
          <Link href={`/artistes/${fav.chanson?.artiste?.slug}`}
                className="text-xs theme-text-muted hover:text-[var(--primary-text)] truncate block"
                onClick={e => e.stopPropagation()}>
            {fav.chanson?.artiste?.nom}
          </Link>
        </div>
      </div>
      {/* Durée */}
      <span className="text-xs theme-text-faint tabular-nums">
        {fav.chanson?.duree || '--:--'}
      </span>
      {/* Actions */}
      <div className="relative" onClick={e => e.stopPropagation()}>
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="p-1.5 rounded-full theme-hover opacity-0 group-hover:opacity-100 transition"
        >
          <MoreHorizontal size={16} className="theme-text-muted" />
        </button>
        {showMenu && (
          <div className="absolute right-0 bottom-full mb-1 theme-card shadow-xl
                          rounded-xl py-1 z-20 min-w-[160px] animate-scale-in">
            <button
              onClick={() => { onRemove(); setShowMenu(false) }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm
                         text-red-400 hover:bg-red-500/10 transition"
            >
              <Heart size={14} fill="currentColor" /> Retirer des favoris
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function EmptyState({ icon, title, description, action }: any) {
  return (
    <div className="theme-card p-16 text-center rounded-2xl">
      {icon}
      <h3 className="text-2xl font-bold theme-text mb-2">{title}</h3>
      <p className="theme-text-muted mb-6">{description}</p>
      {action?.href && (
        <Link href={action.href}
              className="inline-block px-6 py-3 rounded-full text-white font-semibold"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
          {action.label}
        </Link>
      )}
    </div>
  )
}

function TrackSkeleton() {
  return (
    <div className="space-y-2">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3 animate-pulse">
          <div className="w-5 h-5 bg-[var(--bg-surface)] rounded" />
          <div className="w-10 h-10 bg-[var(--bg-surface)] rounded-lg" />
          <div className="flex-1">
            <div className="h-4 bg-[var(--bg-surface)] rounded mb-1 w-2/3" />
            <div className="h-3 bg-[var(--bg-surface)] rounded w-1/3" />
          </div>
          <div className="h-3 bg-[var(--bg-surface)] rounded w-10" />
        </div>
      ))}
    </div>
  )
}

function ArtistSkeleton() {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="text-center animate-pulse">
          <div className="w-24 h-24 rounded-full bg-[var(--bg-surface)] mx-auto mb-3" />
          <div className="h-3 bg-[var(--bg-surface)] rounded w-3/4 mx-auto" />
        </div>
      ))}
    </div>
  )
}
