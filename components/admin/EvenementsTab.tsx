'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import { Plus, Edit2, Trash2, Calendar, MapPin } from 'lucide-react'
import EvenementFormModal from '@/components/modals/EvenementFormModal'

interface Evenement {
  id_evenement: number
  titre: string
  description?: string | null
  date_evenement: string
  lieu: string
  affiche?: string | null
  artistes: Array<{
    id_artiste: number
    nom: string
  }>
}

export default function EvenementsTab() {
  const toast = useToast()
  const [evenements, setEvenements] = useState<Evenement[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedEvenement, setSelectedEvenement] = useState<Evenement | null>(null)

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
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement des événements')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number, titre: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer l'événement "${titre}" ?`)) {
      return
    }

    try {
      const response = await fetch(`/api/evenements/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('Événement supprimé')
        fetchEvenements()
      } else {
        toast.error('Erreur lors de la suppression')
      }
    } catch (error) {
      toast.error('Erreur lors de la suppression')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isUpcoming = (dateString: string) => {
    return new Date(dateString) > new Date()
  }

  const handleEdit = (evenement: Evenement) => {
    setSelectedEvenement(evenement)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedEvenement(null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="theme-text-muted">Chargement...</p>
      </div>
    )
  }

  const upcomingEvents = evenements.filter(e => isUpcoming(e.date_evenement))
  const pastEvents = evenements.filter(e => !isUpcoming(e.date_evenement))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold theme-text">Gestion des Événements</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold transition-all hover:scale-105"
          style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
        >
          <Plus size={20} />
          Nouvel événement
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="theme-card p-4">
          <p className="text-sm theme-text-muted mb-1">Total événements</p>
          <p className="text-2xl font-bold theme-text">{evenements.length}</p>
        </div>
        <div className="theme-card p-4">
          <p className="text-sm theme-text-muted mb-1">À venir</p>
          <p className="text-2xl font-bold text-green-500">{upcomingEvents.length}</p>
        </div>
        <div className="theme-card p-4">
          <p className="text-sm theme-text-muted mb-1">Passés</p>
          <p className="text-2xl font-bold theme-text-muted">{pastEvents.length}</p>
        </div>
      </div>

      {/* Upcoming Events */}
      {upcomingEvents.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold theme-text mb-4">Événements à venir</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingEvents.map((event) => (
              <div key={event.id_evenement} className="theme-card p-6 group">
                <div className="flex gap-4">
                  <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0"
                       style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                    {event.affiche ? (
                      <img src={event.affiche} alt={event.titre} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Calendar size={32} className="text-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg theme-text mb-2 truncate">{event.titre}</h3>
                    <div className="flex items-center gap-2 text-sm theme-text-muted mb-1">
                      <Calendar size={14} />
                      <span>{formatDate(event.date_evenement)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm theme-text-muted mb-2">
                      <MapPin size={14} />
                      <span>{event.lieu}</span>
                    </div>
                    {event.artistes.length > 0 && (
                      <p className="text-xs theme-text-faint">
                        Avec : {event.artistes.map(a => a.nom).join(', ')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(event)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg theme-hover"
                  >
                    <Edit2 size={16} />
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(event.id_evenement, event.titre)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20"
                  >
                    <Trash2 size={16} />
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <div>
          <h2 className="text-xl font-bold theme-text mb-4">Événements passés</h2>
          <div className="theme-card overflow-hidden hidden md:block">
            <table className="w-full">
              <thead className="theme-divider border-b">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold theme-text">Événement</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold theme-text">Date</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold theme-text">Lieu</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold theme-text">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y theme-divider">
                {pastEvents.map((event) => (
                  <tr key={event.id_evenement} className="theme-hover">
                    <td className="px-6 py-4 font-medium theme-text">{event.titre}</td>
                    <td className="px-6 py-4 theme-text-muted text-sm">{formatDate(event.date_evenement)}</td>
                    <td className="px-6 py-4 theme-text-muted text-sm">{event.lieu}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(event)}
                          className="p-2 rounded-lg theme-hover"
                        >
                          <Edit2 size={18} className="theme-text-muted" />
                        </button>
                        <button
                          onClick={() => handleDelete(event.id_evenement, event.titre)}
                          className="p-2 rounded-lg theme-hover"
                        >
                          <Trash2 size={18} className="text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cartes (mobile) */}
          <div className="md:hidden space-y-3">
            {pastEvents.map((event) => (
              <div key={event.id_evenement} className="theme-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium theme-text truncate">{event.titre}</p>
                    <p className="theme-text-muted text-sm mt-1">{formatDate(event.date_evenement)}</p>
                    <p className="theme-text-muted text-sm truncate">{event.lieu}</p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => handleEdit(event)}
                      className="p-2 rounded-lg theme-hover"
                    >
                      <Edit2 size={18} className="theme-text-muted" />
                    </button>
                    <button
                      onClick={() => handleDelete(event.id_evenement, event.titre)}
                      className="p-2 rounded-lg theme-hover"
                    >
                      <Trash2 size={18} className="text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {evenements.length === 0 && (
        <div className="theme-card p-12 text-center">
          <Calendar size={48} className="mx-auto mb-4 theme-text-muted" />
          <p className="theme-text-muted mb-4">Aucun événement pour le moment</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold"
            style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
          >
            <Plus size={20} />
            Créer le premier événement
          </button>
        </div>
      )}

      {/* Modal */}
      <EvenementFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={() => {
          fetchEvenements()
          handleCloseModal()
        }}
        evenement={selectedEvenement}
      />
    </div>
  )
}
