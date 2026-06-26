'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Calendar, MapPin, Users, Search, Filter, ArrowRight } from 'lucide-react'
import ImageWithFallback from '@/components/shared/ImageWithFallback'

type FilterType = 'all' | 'upcoming' | 'past'

interface Evenement {
  id_evenement: number
  titre: string
  description: string | null
  date_evenement: string
  lieu: string
  affiche: string | null
  artistes: Array<{
    id_artiste: number
    nom: string
    slug: string
  }>
}

export default function EvenementsPage() {
  const [evenements, setEvenements] = useState<Evenement[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterType>('upcoming')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchEvenements()
  }, [])

  const fetchEvenements = async () => {
    try {
      const response = await fetch('/api/evenements')
      if (response.ok) {
        const data = await response.json()
        setEvenements(data.data || [])
      }
    } catch (error) {
      console.error('Erreur lors du chargement des événements:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isUpcoming = (dateString: string) => {
    return new Date(dateString) >= new Date()
  }

  const filteredEvenements = evenements
    .filter(event => {
      // Filtre par statut (à venir / passé)
      if (filter === 'upcoming' && !isUpcoming(event.date_evenement)) return false
      if (filter === 'past' && isUpcoming(event.date_evenement)) return false

      // Filtre par recherche
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          event.titre.toLowerCase().includes(query) ||
          event.lieu.toLowerCase().includes(query) ||
          event.artistes.some(a => a.nom.toLowerCase().includes(query))
        )
      }

      return true
    })
    .sort((a, b) => {
      // Trier par date (les plus proches en premier pour "à venir", les plus récents en premier pour "passés")
      const dateA = new Date(a.date_evenement).getTime()
      const dateB = new Date(b.date_evenement).getTime()
      return filter === 'past' ? dateB - dateA : dateA - dateB
    })

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 theme-text" style={{ fontFamily: 'Montserrat' }}>
            Événements Gospel
          </h1>
          <p className="theme-text-muted">
            Découvrez les concerts, festivals et événements gospel au Bénin
          </p>
        </div>

        {/* Filtres et recherche */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          {/* Filtres de statut */}
          <div className="flex gap-3">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                filter === 'all'
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'theme-card theme-text hover:shadow-md'
              }`}
            >
              <Filter className="w-4 h-4" />
              Tous
            </button>
            <button
              onClick={() => setFilter('upcoming')}
              className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                filter === 'upcoming'
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'theme-card theme-text hover:shadow-md'
              }`}
            >
              <Calendar className="w-4 h-4" />
              À venir
            </button>
            <button
              onClick={() => setFilter('past')}
              className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                filter === 'past'
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'theme-card theme-text hover:shadow-md'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Passés
            </button>
          </div>

          {/* Barre de recherche */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-text-muted" />
            <input
              type="text"
              placeholder="Rechercher un événement, lieu ou artiste..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg theme-card theme-text border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        {/* Liste des événements */}
        {loading ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Chargement des événements...</p>
          </div>
        ) : filteredEvenements.length === 0 ? (
          <div className="text-center py-12 theme-card rounded-xl">
            <div className="mb-4 flex justify-center">
              <Calendar className="w-16 h-16 theme-text-muted" />
            </div>
            <h2 className="text-2xl font-bold mb-2 theme-text" style={{ fontFamily: 'Montserrat' }}>
              {searchQuery ? 'Aucun résultat' : 'Aucun événement'}
            </h2>
            <p className="theme-text-muted">
              {searchQuery
                ? 'Essayez avec d\'autres mots-clés'
                : filter === 'upcoming'
                ? 'Aucun événement à venir pour le moment'
                : 'Aucun événement passé'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvenements.map((event) => {
              const upcoming = isUpcoming(event.date_evenement)
              
              return (
                <Link key={event.id_evenement} href={`/evenements/${event.id_evenement}`}>
                  <article className="theme-card hover:shadow-xl transition-all overflow-hidden group cursor-pointer h-full flex flex-col">
                    {/* Badge statut */}
                    <div className="absolute top-3 right-3 z-10">
                      <span
                        className={`px-3 py-1 text-xs font-medium rounded-full ${
                          upcoming
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-600 text-white'
                        }`}
                      >
                        {upcoming ? 'À venir' : 'Passé'}
                      </span>
                    </div>

                    {/* Affiche */}
                    <div className="aspect-video relative overflow-hidden">
                      {event.affiche ? (
                        <ImageWithFallback
                          src={event.affiche}
                          alt={event.titre}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div
                          style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}
                          className="w-full h-full flex items-center justify-center"
                        >
                          <Calendar className="w-24 h-24 text-white" />
                        </div>
                      )}
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      {/* Date et heure */}
                      <div className="flex items-center gap-2 text-sm theme-text-muted mb-3">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(event.date_evenement)}</span>
                        <span>•</span>
                        <span>{formatTime(event.date_evenement)}</span>
                      </div>

                      {/* Titre */}
                      <h2
                        className="text-xl font-bold mb-3 theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors line-clamp-2"
                        style={{ fontFamily: 'Montserrat' }}
                      >
                        {event.titre}
                      </h2>

                      {/* Lieu */}
                      <div className="flex items-center gap-2 text-sm theme-text-muted mb-3">
                        <MapPin className="w-4 h-4 flex-shrink-0" />
                        <span className="line-clamp-1">{event.lieu}</span>
                      </div>

                      {/* Artistes */}
                      {event.artistes.length > 0 && (
                        <div className="flex items-start gap-2 text-sm theme-text-muted mb-4">
                          <Users className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <span className="line-clamp-2">
                              {event.artistes.map(a => a.nom).join(', ')}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Description */}
                      {event.description && (
                        <p className="theme-text-muted text-sm line-clamp-2 flex-1">
                          {event.description}
                        </p>
                      )}

                      {/* Lien */}
                      <div className="mt-4 font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all theme-text-accent">
                        Voir les détails
                        <ArrowRight size={14} />
                      </div>
                    </div>
                  </article>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
