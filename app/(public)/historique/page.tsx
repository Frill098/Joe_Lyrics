'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Music2, Trash2, Clock, Calendar } from 'lucide-react'
import { useToast } from '@/lib/toast'
import ImageWithFallback from '@/components/shared/ImageWithFallback'

interface Ecoute {
  id_ecoute: number
  date_ecoute: string
  chanson: {
    id_chanson: number
    titre: string
    slug: string
    image_url: string | null
    artiste: {
      nom: string
      slug: string
    }
  }
}

type FilterType = 'all' | 'week' | 'month'

export default function HistoriquePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const toast = useToast()
  const [ecoutes, setEcoutes] = useState<Ecoute[]>([])
  const [filteredEcoutes, setFilteredEcoutes] = useState<Ecoute[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterType>('all')
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    } else if (status === 'authenticated') {
      fetchEcoutes()
    }
  }, [status, router])

  useEffect(() => {
    applyFilter()
  }, [ecoutes, filter])

  const fetchEcoutes = async () => {
    try {
      const response = await fetch(`/api/ecoutes?utilisateur_id=${session?.user?.id}&limit=200`)
      if (response.ok) {
        const data = await response.json()
        setEcoutes(data.data || [])
      }
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error)
      toast.error('Erreur lors du chargement')
    } finally {
      setLoading(false)
    }
  }

  const applyFilter = () => {
    if (filter === 'all') {
      setFilteredEcoutes(ecoutes)
      return
    }

    const now = new Date()
    const filtered = ecoutes.filter(ecoute => {
      const ecouteDate = new Date(ecoute.date_ecoute)
      const diffInDays = Math.floor((now.getTime() - ecouteDate.getTime()) / (1000 * 60 * 60 * 24))

      if (filter === 'week') return diffInDays <= 7
      if (filter === 'month') return diffInDays <= 30
      return true
    })

    setFilteredEcoutes(filtered)
  }

  const handleClearHistory = async () => {
    setDeleting(true)
    try {
      const response = await fetch('/api/ecoutes', {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression')
      }

      const data = await response.json()
      toast.success(data.message || 'Historique vidé avec succès')
      setEcoutes([])
      setFilteredEcoutes([])
      setShowConfirmDelete(false)
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors de la suppression de l\'historique')
    } finally {
      setDeleting(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`
    if (diffInMinutes < 1440) return `Il y a ${Math.floor(diffInMinutes / 60)} h`
    if (diffInMinutes < 10080) return `Il y a ${Math.floor(diffInMinutes / 1440)} j`
    
    return date.toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'short', 
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
    })
  }

  const formatFullDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Dédoublonner par chanson (garder la plus récente)
  const getUniqueEcoutes = (ecoutesList: Ecoute[]) => {
    const seen = new Map<number, Ecoute>()
    
    ecoutesList.forEach(ecoute => {
      const existing = seen.get(ecoute.chanson.id_chanson)
      if (!existing || new Date(ecoute.date_ecoute) > new Date(existing.date_ecoute)) {
        seen.set(ecoute.chanson.id_chanson, ecoute)
      }
    })
    
    return Array.from(seen.values())
  }

  const uniqueEcoutes = getUniqueEcoutes(filteredEcoutes)

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 mx-auto mb-4"
               style={{ borderColor: 'var(--primary)' }}></div>
          <p className="theme-text-muted">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold theme-text mb-2">Historique d'écoute</h1>
              <p className="theme-text-muted">
                {uniqueEcoutes.length} chanson{uniqueEcoutes.length > 1 ? 's' : ''} unique{uniqueEcoutes.length > 1 ? 's' : ''} • {filteredEcoutes.length} écoute{filteredEcoutes.length > 1 ? 's' : ''} au total
              </p>
            </div>
            {ecoutes.length > 0 && (
              <button
                onClick={() => setShowConfirmDelete(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg theme-card theme-hover transition-colors text-red-500 hover:text-red-600"
              >
                <Trash2 size={18} />
                <span className="font-semibold">Vider l'historique</span>
              </button>
            )}
          </div>

          {/* Filtres */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                filter === 'all'
                  ? 'text-white'
                  : 'theme-card theme-hover theme-text'
              }`}
              style={filter === 'all' ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
            >
              Tout
            </button>
            <button
              onClick={() => setFilter('week')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                filter === 'week'
                  ? 'text-white'
                  : 'theme-card theme-hover theme-text'
              }`}
              style={filter === 'week' ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
            >
              Cette semaine
            </button>
            <button
              onClick={() => setFilter('month')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                filter === 'month'
                  ? 'text-white'
                  : 'theme-card theme-hover theme-text'
              }`}
              style={filter === 'month' ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
            >
              Ce mois
            </button>
          </div>
        </div>

        {/* Liste des écoutes */}
        {uniqueEcoutes.length === 0 ? (
          <div className="theme-card p-12 text-center">
            <Clock size={64} className="mx-auto mb-4 theme-text-muted" />
            <h2 className="text-2xl font-bold theme-text mb-2">
              {filter === 'all' ? 'Aucune écoute' : 'Aucune écoute pour cette période'}
            </h2>
            <p className="theme-text-muted mb-6">
              {filter === 'all' 
                ? 'Commencez à écouter des chansons pour voir votre historique ici'
                : 'Essayez de changer le filtre pour voir plus d\'écoutes'
              }
            </p>
            <Link
              href="/chansons"
              className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-lg font-semibold transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              <Music2 size={20} />
              Découvrir des chansons
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {uniqueEcoutes.map(ecoute => (
              <Link
                key={ecoute.id_ecoute}
                href={`/chansons/${ecoute.chanson.slug}`}
                className="theme-card p-4 theme-hover transition-all group"
              >
                <div className="flex gap-4">
                  <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                    <ImageWithFallback
                      src={ecoute.chanson.image_url}
                      alt={ecoute.chanson.titre}
                      type="chanson"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      iconSize={24}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold theme-text truncate group-hover:text-teal-500 transition-colors">
                      {ecoute.chanson.titre}
                    </h3>
                    <Link
                      href={`/artistes/${ecoute.chanson.artiste.slug}`}
                      className="text-sm theme-text-muted hover:text-teal-500 transition-colors truncate block"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {ecoute.chanson.artiste.nom}
                    </Link>
                    <div className="flex items-center gap-2 mt-2 text-xs theme-text-faint">
                      <Clock size={12} />
                      <span title={formatFullDate(ecoute.date_ecoute)}>
                        {formatDate(ecoute.date_ecoute)}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Modal de confirmation de suppression */}
      {showConfirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 animate-fade-in">
          <div className="theme-card shadow-2xl max-w-md w-full p-6 animate-scale-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-500 bg-opacity-20 flex items-center justify-center">
                <Trash2 size={24} className="text-red-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold theme-text">Vider l'historique ?</h2>
                <p className="text-sm theme-text-muted">Cette action est irréversible</p>
              </div>
            </div>
            <p className="theme-text-muted mb-6">
              Êtes-vous sûr de vouloir supprimer toutes vos écoutes ({ecoutes.length}) ? 
              Vous ne pourrez pas récupérer ces données.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowConfirmDelete(false)}
                disabled={deleting}
                className="px-6 py-2 theme-card theme-hover rounded-lg transition-colors disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                onClick={handleClearHistory}
                disabled={deleting}
                className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all disabled:opacity-50 font-semibold"
              >
                {deleting ? 'Suppression...' : 'Vider l\'historique'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
