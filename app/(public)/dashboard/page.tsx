'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Music2, Mic2, Heart, MessageCircle } from 'lucide-react'

interface Favori {
  id_favori: number
  type_cible: 'chanson' | 'artiste'
  id_cible: number
  date_ajout: string
  chanson?: {
    titre: string
    slug: string
    artiste: { nom: string }
  }
  artiste?: {
    nom: string
    slug: string
  }
}

interface Ecoute {
  id_ecoute: number
  date_ecoute: string
  chanson: {
    titre: string
    slug: string
    artiste: { nom: string }
  }
}

interface Commentaire {
  id_commentaire: number
  contenu: string
  date_commentaire: string
  chanson: {
    titre: string
    slug: string
    artiste: { nom: string }
  }
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [favoris, setFavoris] = useState<Favori[]>([])
  const [ecoutes, setEcoutes] = useState<Ecoute[]>([])
  const [commentaires, setCommentaires] = useState<Commentaire[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    } else if (status === 'authenticated') {
      fetchUserData()
    }
  }, [status, router])

  const fetchUserData = async () => {
    try {
      // Récupérer les données utilisateur
      const response = await fetch(`/api/utilisateurs/${session?.user?.id}`)
      if (response.ok) {
        const data = await response.json()
        const user = data.data
        
        setFavoris(user.favoris || [])
        setCommentaires(user.commentaires || [])
      }

      // Récupérer l'historique d'écoutes
      const ecoutesRes = await fetch(`/api/ecoutes?utilisateur_id=${session?.user?.id}&limit=10`)
      if (ecoutesRes.ok) {
        const ecoutesData = await ecoutesRes.json()
        setEcoutes(ecoutesData.data || [])
      }
      
      setLoading(false)
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error)
      setLoading(false)
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`
    if (diffInMinutes < 1440) return `Il y a ${Math.floor(diffInMinutes / 60)} h`
    return `Il y a ${Math.floor(diffInMinutes / 1440)} j`
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="theme-text-muted">Chargement...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Message de bienvenue */}
        <div className="rounded-2xl p-8 mb-8 theme-card"
             style={{ background: 'linear-gradient(135deg, var(--bg-card), var(--bg-surface))' }}>
          <div className="flex items-center gap-4 mb-4">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl"
                 style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
              {session?.user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="text-3xl font-bold theme-text">
                Bienvenue, {session?.user?.name || 'Utilisateur'} !
              </h1>
              <p className="theme-text-muted">
                Plongez dans votre univers musical gospel personnalisé.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              href="/chansons"
              className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-lg font-semibold transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              <Music2 size={20} />
              Découvrir de nouvelles paroles
            </Link>
            <Link
              href="/bibliotheque"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all theme-card theme-hover"
            >
              <Heart size={20} />
              Ma Bibliothèque
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne gauche */}
          <div className="lg:col-span-2 space-y-8">
            {/* Récemment écoutés */}
            <section className="theme-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold theme-text">Récemment écoutés</h2>
                <Link href="/historique" className="theme-text-accent hover:opacity-80 text-sm font-medium transition">
                  Voir tout
                </Link>
              </div>

              {ecoutes.length === 0 ? (
                <div className="text-center py-8">
                  <Music2 size={48} className="mx-auto mb-3 theme-text-muted" />
                  <p className="theme-text-muted mb-4">Aucune écoute récente</p>
                  <Link href="/chansons" className="theme-text-accent hover:opacity-80 font-medium transition">
                    Découvrir des chansons
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {ecoutes.slice(0, 6).map(ecoute => (
                    <Link
                      key={ecoute.id_ecoute}
                      href={`/chansons/${ecoute.chanson.slug}`}
                      className="flex items-center gap-3 p-3 rounded-lg theme-hover transition"
                    >
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                           style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                        <Music2 size={20} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm truncate theme-text">
                          {ecoute.chanson.titre}
                        </h3>
                        <p className="text-xs theme-text-muted truncate">
                          {ecoute.chanson.artiste.nom}
                        </p>
                      </div>
                      <span className="text-xs theme-text-faint">
                        {formatTimeAgo(ecoute.date_ecoute)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Titres aimés */}
            <section className="theme-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold theme-text">Titres aimés</h2>
                <Link href="/bibliotheque?tab=chansons" className="theme-text-accent hover:opacity-80 text-sm font-medium transition">
                  Voir tout
                </Link>
              </div>

              {favoris.filter(f => f.type_cible === 'chanson').length === 0 ? (
                <div className="text-center py-8">
                  <Heart size={48} className="mx-auto mb-3 theme-text-muted" />
                  <p className="theme-text-muted mb-4">Aucun titre aimé pour le moment</p>
                  <Link href="/chansons" className="theme-text-accent hover:opacity-80 font-medium transition">
                    Découvrir des chansons
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {favoris.filter(f => f.type_cible === 'chanson').slice(0, 4).map(favori => (
                    <Link
                      key={favori.id_favori}
                      href={`/chansons/${favori.chanson?.slug}`}
                      className="flex items-center gap-3 p-3 rounded-lg theme-hover transition"
                    >
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                           style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                        <Music2 size={20} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm truncate theme-text">
                          {favori.chanson?.titre}
                        </h3>
                        <p className="text-xs theme-text-muted truncate">
                          {favori.chanson?.artiste.nom}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Artistes suivis */}
            <section className="theme-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold theme-text">Artistes suivis</h2>
                <Link href="/bibliotheque?tab=artistes" className="theme-text-accent hover:opacity-80 text-sm font-medium transition">
                  Voir tout
                </Link>
              </div>

              {favoris.filter(f => f.type_cible === 'artiste').length === 0 ? (
                <div className="text-center py-8">
                  <Mic2 size={48} className="mx-auto mb-3 theme-text-muted" />
                  <p className="theme-text-muted mb-4">Aucun artiste suivi</p>
                  <Link href="/artistes" className="theme-text-accent hover:opacity-80 font-medium transition">
                    Découvrir des artistes
                  </Link>
                </div>
              ) : (
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {favoris.filter(f => f.type_cible === 'artiste').slice(0, 6).map(favori => (
                    <Link
                      key={favori.id_favori}
                      href={`/artistes/${favori.artiste?.slug}`}
                      className="flex flex-col items-center gap-2 p-3 rounded-lg theme-hover transition min-w-[100px]"
                    >
                      <div className="w-16 h-16 rounded-full flex items-center justify-center"
                           style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                        <Mic2 size={24} className="text-white" />
                      </div>
                      <p className="font-semibold text-xs text-center theme-text truncate w-full">
                        {favori.artiste?.nom}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Colonne droite */}
          <div className="space-y-8">
            {/* Historique d'Écoute */}
            <section className="theme-card p-6">
              <h2 className="text-xl font-bold mb-4 theme-text">Historique d'Écoute</h2>
              
              {ecoutes.length === 0 ? (
                <p className="theme-text-muted text-sm text-center py-4">Aucune écoute récente</p>
              ) : (
                <div className="space-y-4">
                  {ecoutes.map(ecoute => (
                    <div key={ecoute.id_ecoute} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center"
                           style={{ backgroundColor: 'rgba(13, 148, 136, 0.2)' }}>
                        <svg className="w-4 h-4 theme-text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <Link href={`/chansons/${ecoute.chanson.slug}`}
                              className="text-sm theme-text hover:text-[var(--primary-text)]">
                          {ecoute.chanson.titre}
                        </Link>
                        <p className="text-xs theme-text-muted">{ecoute.chanson.artiste.nom}</p>
                      </div>
                      <span className="text-xs theme-text-faint">
                        {formatTimeAgo(ecoute.date_ecoute)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Mes Commentaires Récents */}
            <section className="theme-card p-6">
              <h2 className="text-xl font-bold mb-4 theme-text">Mes Commentaires Récents</h2>
              
              {commentaires.length === 0 ? (
                <div className="text-center py-8 theme-text-muted">
                  <svg className="w-8 h-8 mx-auto mb-2 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <p className="text-sm">Vous n'avez pas encore posté de commentaire</p>
                  <Link href="/chansons" className="theme-text-accent text-sm mt-2 inline-block hover:opacity-80">
                    Découvrir des chansons →
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {commentaires.slice(0, 3).map(c => (
                    <div key={c.id_commentaire} className="border-l-4 pl-4 py-2" style={{ borderColor: 'var(--primary-text)' }}>
                      <p className="text-sm mb-1 theme-text">"{c.contenu}"</p>
                      <Link href={`/chansons/${c.chanson.slug}`}
                            className="text-xs theme-text-muted hover:text-[var(--primary-text)]">
                        sur '{c.chanson.titre}'
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Activité Récente */}
            <section className="theme-card p-6">
              <h2 className="text-xl font-bold mb-4 theme-text">Activité Récente</h2>
              
              {ecoutes.length === 0 && commentaires.length === 0 && favoris.length === 0 ? (
                <p className="theme-text-muted text-sm text-center py-4">Aucune activité récente</p>
              ) : (
                <div className="space-y-3">
                  {favoris.slice(0, 2).map(fav => (
                    <div key={fav.id_favori} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                           style={{ backgroundColor: 'rgba(13, 148, 136, 0.2)' }}>
                        <Heart size={16} className="theme-text-accent" />
                      </div>
                      <p className="text-sm theme-text">
                        Vous avez ajouté {fav.type_cible === 'chanson' ? `'${fav.chanson?.titre}'` : fav.artiste?.nom} à vos favoris
                      </p>
                    </div>
                  ))}
                  {commentaires.slice(0, 2).map(c => (
                    <div key={c.id_commentaire} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                           style={{ backgroundColor: 'rgba(168, 85, 247, 0.2)' }}>
                        <MessageCircle size={16} className="text-purple-400" />
                      </div>
                      <p className="text-sm theme-text">
                        Vous avez commenté '{c.chanson.titre}'
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Paramètres du Compte */}
            <section className="rounded-xl p-6 theme-card"
                     style={{ background: 'linear-gradient(135deg, var(--bg-card), var(--bg-surface))' }}>
              <h2 className="text-xl font-bold mb-2 theme-text">Paramètres du Compte</h2>
              <p className="text-sm theme-text-muted mb-4">
                Gérez votre profil, vos préférences de notification et vos informations de connexion.
              </p>
              <Link
                href="/settings"
                className="inline-flex items-center gap-2 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-all"
                style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Gérer le compte
              </Link>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
