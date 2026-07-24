'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Music2, Trash2, Clock, X } from 'lucide-react'
import { useToast } from '@/lib/toast'
import { formatRelativeTime } from '@/lib/utils'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import type { EcouteAvecChanson } from '@/types'

type FilterType = 'all' | 'week' | 'month'

interface HistoriqueModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function HistoriqueModal({ isOpen, onClose }: HistoriqueModalProps) {
  const { data: session } = useSession()
  const toast = useToast()
  const [ecoutes, setEcoutes] = useState<EcouteAvecChanson[]>([])
  const [filteredEcoutes, setFilteredEcoutes] = useState<EcouteAvecChanson[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterType>('all')
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isOpen && session?.user?.id) {
      fetchEcoutes()
    }
  }, [isOpen, session?.user?.id])

  useEffect(() => {
    applyFilter()
  }, [ecoutes, filter])

  // Fermer avec Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  // Bloquer le scroll du body quand le modal est ouvert
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const fetchEcoutes = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/ecoutes?utilisateur_id=${session?.user?.id}&limit=200`)
      if (response.ok) {
        const data = await response.json()
        // Trier du plus récent au plus ancien
        const sorted = (data.data || []).sort((a: EcouteAvecChanson, b: EcouteAvecChanson) =>
          new Date(b.date_ecoute).getTime() - new Date(a.date_ecoute).getTime()
        )
        setEcoutes(sorted)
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
  const getUniqueEcoutes = (ecoutesList: EcouteAvecChanson[]) => {
    const seen = new Map<number, EcouteAvecChanson>()
    
    ecoutesList.forEach(ecoute => {
      const existing = seen.get(ecoute.chanson.id_chanson)
      if (!existing || new Date(ecoute.date_ecoute) > new Date(existing.date_ecoute)) {
        seen.set(ecoute.chanson.id_chanson, ecoute)
      }
    })
    
    return Array.from(seen.values())
  }

  const uniqueEcoutes = getUniqueEcoutes(filteredEcoutes)

  if (!isOpen || !mounted) return null

  const modalContent = (
    <>
      {/* Overlay + Modal Container */}
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black bg-opacity-50 animate-fade-in"
        style={{ 
          position: 'fixed !important' as any,
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        onClick={onClose}
      >
        <div 
          className="theme-card shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-scale-in"
          style={{ 
            maxHeight: 'calc(100vh - 2rem)',
            position: 'relative'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 sm:p-6 border-b theme-divider">
            <div className="flex-1 min-w-0 pr-4">
              <h2 className="text-xl sm:text-2xl font-bold theme-text mb-1 truncate">Historique d'écoute</h2>
              <p className="text-xs sm:text-sm theme-text-muted truncate">
                {uniqueEcoutes.length} chanson{uniqueEcoutes.length > 1 ? 's' : ''} unique{uniqueEcoutes.length > 1 ? 's' : ''} • {filteredEcoutes.length} écoute{filteredEcoutes.length > 1 ? 's' : ''} au total
              </p>
            </div>
            <div className="flex items-center gap-2">
              {ecoutes.length > 0 && (
                <button
                  onClick={() => setShowConfirmDelete(true)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg theme-hover transition-colors text-red-500 hover:text-red-600"
                  title="Vider l'historique"
                >
                  <Trash2 size={18} />
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 rounded-lg theme-hover transition-colors theme-text-muted hover:theme-text"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Filtres */}
          <div className="flex gap-2 px-4 sm:px-6 pt-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 sm:px-4 py-2 rounded-lg font-semibold transition-all text-xs sm:text-sm ${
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
              className={`px-3 sm:px-4 py-2 rounded-lg font-semibold transition-all text-xs sm:text-sm ${
                filter === 'week'
                  ? 'text-white'
                  : 'theme-card theme-hover theme-text'
              }`}
              style={filter === 'week' ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
            >
              <span className="hidden sm:inline">Cette semaine</span>
              <span className="sm:hidden">Semaine</span>
            </button>
            <button
              onClick={() => setFilter('month')}
              className={`px-3 sm:px-4 py-2 rounded-lg font-semibold transition-all text-xs sm:text-sm ${
                filter === 'month'
                  ? 'text-white'
                  : 'theme-card theme-hover theme-text'
              }`}
              style={filter === 'month' ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
            >
              <span className="hidden sm:inline">Ce mois</span>
              <span className="sm:hidden">Mois</span>
            </button>
          </div>

          {/* Contenu */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 mx-auto mb-4"
                       style={{ borderColor: 'var(--primary)' }}></div>
                  <p className="theme-text-muted">Chargement...</p>
                </div>
              </div>
            ) : uniqueEcoutes.length === 0 ? (
              <div className="text-center py-12">
                <Clock size={64} className="mx-auto mb-4 theme-text-muted" />
                <h3 className="text-xl font-bold theme-text mb-2">
                  {filter === 'all' ? 'Aucune écoute' : 'Aucune écoute pour cette période'}
                </h3>
                <p className="theme-text-muted mb-6">
                  {filter === 'all' 
                    ? 'Commencez à écouter des chansons pour voir votre historique ici'
                    : 'Essayez de changer le filtre pour voir plus d\'écoutes'
                  }
                </p>
                <Link
                  href="/chansons"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-lg font-semibold transition-all hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
                >
                  <Music2 size={20} />
                  Découvrir des chansons
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {uniqueEcoutes.map(ecoute => (
                  <Link
                    key={ecoute.id_ecoute}
                    href={`/chansons/${ecoute.chanson.slug}`}
                    onClick={onClose}
                    className="theme-card p-3 theme-hover transition-all group"
                  >
                    <div className="flex gap-3">
                      <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
                        <ImageWithFallback
                          src={ecoute.chanson.image_url}
                          alt={ecoute.chanson.titre}
                          type="chanson"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          iconSize={20}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold theme-text truncate group-hover:text-teal-500 transition-colors text-sm">
                          {ecoute.chanson.titre}
                        </h4>
                        <p className="text-xs theme-text-muted truncate">
                          {ecoute.chanson.artiste.nom}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1.5 text-xs theme-text-faint">
                          <Clock size={11} />
                          <span title={formatFullDate(ecoute.date_ecoute)}>
                            {formatRelativeTime(ecoute.date_ecoute)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de confirmation de suppression */}
      {showConfirmDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black bg-opacity-50 animate-fade-in">
          <div className="theme-card shadow-2xl max-w-md w-full p-6 animate-scale-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-500 bg-opacity-20 flex items-center justify-center">
                <Trash2 size={24} className="text-red-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold theme-text">Vider l'historique ?</h3>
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
    </>
  )

  return createPortal(modalContent, document.body)
}
