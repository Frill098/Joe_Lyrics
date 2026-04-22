'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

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
      // TODO: Implémenter les appels API pour récupérer les données utilisateur
      // const [favorisRes, ecoutesRes, commentairesRes] = await Promise.all([
      //   fetch('/api/favoris'),
      //   fetch('/api/ecoutes'),
      //   fetch('/api/commentaires')
      // ])
      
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
        <p className="text-gray-600">Chargement...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Message de bienvenue */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-700 rounded-2xl p-8 mb-8 border border-gray-700">
          <h1 className="text-3xl font-bold mb-2 text-white">
            Bienvenue, utilisateur JoeLyrics !
          </h1>
          <p className="text-gray-300 mb-4">
            Plongez dans votre univers musical gospel personnalisé.
          </p>
          <Link
            href="/chansons"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white px-6 py-3 rounded-lg font-semibold transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
            Découvrir de nouvelles paroles
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne gauche */}
          <div className="lg:col-span-2 space-y-8">
            {/* Mes Favoris */}
            <section className="bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Mes Favoris</h2>
                <Link href="/favoris" className="hover:text-teal-400 text-sm font-medium transition"
                      style={{ color: '#40E0D0' }}>
                  Voir tout
                </Link>
              </div>

              {favoris.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-3">❤️</div>
                  <p className="text-gray-400 mb-4">Aucun favori pour le moment</p>
                  <Link href="/chansons" className="hover:text-teal-400 font-medium transition"
                        style={{ color: '#40E0D0' }}>
                    Découvrir des chansons
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {favoris.slice(0, 4).map(favori => (
                    <div key={favori.id_favori} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-700 transition">
                      <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-2xl">
                          {favori.type_cible === 'chanson' ? '🎵' : '🎤'}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm truncate text-white">
                          {favori.type_cible === 'chanson' ? favori.chanson?.titre : favori.artiste?.nom}
                        </h3>
                        <p className="text-xs text-gray-400 truncate">
                          {favori.type_cible === 'chanson' ? favori.chanson?.artiste.nom : 'Artiste'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Mes Téléchargements */}
            <section className="bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-700">
              <h2 className="text-2xl font-bold mb-6 text-white">Mes Téléchargements</h2>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-700 transition">
                  <svg className="w-5 h-5" style={{ color: '#40E0D0' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-white">Paroles PDF de 'La grâce' de Grâce Divine</p>
                    <p className="text-xs text-gray-400">Il y a 1 semaine</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-700 transition">
                  <svg className="w-5 h-5" style={{ color: '#40E0D0' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-white">Paroles PDF de 'Victoire' de Pasteur Patrick</p>
                    <p className="text-xs text-gray-400">Il y a 2 semaines</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-700 transition">
                  <svg className="w-5 h-5" style={{ color: '#40E0D0' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-white">Paroles PDF de 'Louange Éternelle' de Chorale Céleste</p>
                    <p className="text-xs text-gray-400">Il y a 1 mois</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Colonne droite */}
          <div className="space-y-8">
            {/* Historique d'Écoute */}
            <section className="bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-700">
              <h2 className="text-xl font-bold mb-4 text-white">Historique d'Écoute</h2>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 mt-1" style={{ color: '#40E0D0' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm text-white">Vous avez écouté <span className="font-semibold">'Je suis là'</span> de Fall</p>
                    <p className="text-xs text-gray-400">Il y a 2 min</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 mt-1" style={{ color: '#40E0D0' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm text-white">Vous avez écouté <span className="font-semibold">'La main de l'Éternel'</span> de John Wole</p>
                    <p className="text-xs text-gray-400">Il y a 35 min</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 mt-1" style={{ color: '#40E0D0' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm text-white">Vous avez écouté <span className="font-semibold">'Ton amour'</span> de Psaumiste Samuel</p>
                    <p className="text-xs text-gray-400">Il y a 1 heure</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 mt-1" style={{ color: '#40E0D0' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm text-white">Vous avez écouté <span className="font-semibold">'Tu es fidèle'</span> de Ella</p>
                    <p className="text-xs text-gray-400">Il y a 3 heures</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 mt-1" style={{ color: '#40E0D0' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm text-white">Vous avez écouté <span className="font-semibold">'Mon berger'</span> de Dégnon</p>
                    <p className="text-xs text-gray-400">Hier</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Mes Commentaires Récents */}
            <section className="bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-700">
              <h2 className="text-xl font-bold mb-4 text-white">Mes Commentaires Récents</h2>
              
              <div className="space-y-4">
                <div className="border-l-4 pl-4 py-2" style={{ borderColor: '#40E0D0' }}>
                  <p className="text-sm mb-2 text-white">Superbe interprétation, ces paroles sont une bénédiction !</p>
                  <p className="text-xs text-gray-400">sur 'Alléluia' de Rosy</p>
                </div>

                <div className="border-l-4 border-purple-500 pl-4 py-2">
                  <p className="text-sm mb-2 text-white">Ces paroles touchent l'âme et donnent de l'espoir.</p>
                  <p className="text-xs text-gray-400">sur 'Mon Rocher' de Géraldine</p>
                </div>

                <div className="border-l-4 border-pink-500 pl-4 py-2">
                  <p className="text-sm mb-2 text-white">J'adore cette chanson, elle me donne la force !</p>
                  <p className="text-xs text-gray-400">sur 'Jésus Revient' de Nestor David</p>
                </div>
              </div>
            </section>

            {/* Activité Récente */}
            <section className="bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-700">
              <h2 className="text-xl font-bold mb-4 text-white">Activité Récente</h2>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-teal-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span style={{ color: '#40E0D0' }}>❤️</span>
                  </div>
                  <p className="text-sm text-white">Vous avez ajouté 'Alléluia' à vos favoris</p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-green-400">👍</span>
                  </div>
                  <p className="text-sm text-white">Votre commentaire sur 'Mon Rocher' a reçu un J'aime</p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-purple-400">🏆</span>
                  </div>
                  <p className="text-sm text-white">Vous avez obtenu le badge 'Auditeur Assidu' !</p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-yellow-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-yellow-400">🎵</span>
                  </div>
                  <p className="text-sm text-white">Vous avez écouté 50 chansons ce mois-ci</p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-pink-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-pink-400">🔔</span>
                  </div>
                  <p className="text-sm text-white">Nouvelles paroles disponibles de votre artiste favori, Géraldine</p>
                </div>
              </div>
            </section>

            {/* Paramètres du Compte */}
            <section className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-sm p-6 border border-gray-700">
              <h2 className="text-xl font-bold mb-2 text-white">Paramètres du Compte</h2>
              <p className="text-sm text-gray-300 mb-4">
                Gérez votre profil, vos préférences de notification et vos informations de connexion.
              </p>
              <Link
                href="/settings"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white px-4 py-2 rounded-lg font-semibold text-sm transition"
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
