'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import { History, ChevronLeft, ChevronRight, Filter, X, Eye, Trash2 } from 'lucide-react'
import { formatDetailsForDisplay, getModificationMessage } from '@/lib/audit-log'

type ActionType = 'CREATE' | 'UPDATE' | 'DELETE'
type EntiteType = 'artiste' | 'chanson' | 'album' | 'article' | 'utilisateur' | 'evenement'

interface HistoriqueItem {
  id: number
  action: ActionType
  entite: EntiteType
  idEntite: number
  nomEntite: string
  details: any
  dateAction: string
  utilisateur: {
    id: number
    nom: string
    email: string
  }
}

export default function HistoriqueTab() {
  const toast = useToast()
  const [historique, setHistorique] = useState<HistoriqueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  
  // Filtres
  const [filterAction, setFilterAction] = useState<ActionType | ''>('')
  const [filterEntite, setFilterEntite] = useState<EntiteType | ''>('')
  const [showFilters, setShowFilters] = useState(false)
  
  // Modal détails
  const [selectedItem, setSelectedItem] = useState<HistoriqueItem | null>(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  useEffect(() => {
    fetchHistorique()
  }, [page, filterAction, filterEntite])

  const fetchHistorique = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20'
      })
      
      if (filterAction) params.append('action', filterAction)
      if (filterEntite) params.append('entite', filterEntite)

      const response = await fetch(`/api/historique?${params}`)
      if (response.ok) {
        const data = await response.json()
        setHistorique(data.data.historique || [])
        setTotal(data.data.pagination.total)
        setTotalPages(data.data.pagination.totalPages)
      }
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement de l\'historique')
    } finally {
      setLoading(false)
    }
  }

  const handleCleanOld = async () => {
    if (!confirm('Supprimer l\'historique de plus d\'un an ? Cette action est irréversible.')) {
      return
    }

    try {
      const response = await fetch('/api/historique?jours=365', {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Erreur lors du nettoyage')
      }

      const data = await response.json()
      toast.success(data.message || 'Historique nettoyé')
      fetchHistorique()
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors du nettoyage')
    }
  }

  const getActionBadge = (action: ActionType) => {
    const styles = {
      CREATE: 'bg-green-500/20 text-green-500 border-green-500/30',
      UPDATE: 'bg-orange-500/20 text-orange-500 border-orange-500/30',
      DELETE: 'bg-red-500/20 text-red-500 border-red-500/30'
    }
    const labels = {
      CREATE: 'Création',
      UPDATE: 'Modification',
      DELETE: 'Suppression'
    }
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium border ${styles[action]}`}>
        {labels[action]}
      </span>
    )
  }

  const getEntiteLabel = (entite: EntiteType) => {
    const labels = {
      artiste: 'Artiste',
      chanson: 'Chanson',
      album: 'Album',
      article: 'Article',
      utilisateur: 'Utilisateur',
      evenement: 'Événement'
    }
    return labels[entite]
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const openDetails = (item: HistoriqueItem) => {
    setSelectedItem(item)
    setShowDetailsModal(true)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold theme-text">Historique des modifications</h1>
          <p className="theme-text-muted mt-1">{total} modification{total > 1 ? 's' : ''} enregistrée{total > 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg theme-card theme-hover transition-colors"
          >
            <Filter size={18} />
            Filtres
          </button>
          <button
            onClick={handleCleanOld}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/40 text-red-400 hover:bg-red-500/10 transition"
          >
            <Trash2 size={18} />
            Nettoyer (&gt;1 an)
          </button>
        </div>
      </div>

      {/* Filtres */}
      {showFilters && (
        <div className="theme-card p-4 mb-6 animate-scale-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-semibold theme-text mb-2 block">Action</label>
              <select
                value={filterAction}
                onChange={(e) => {
                  setFilterAction(e.target.value as ActionType | '')
                  setPage(1)
                }}
                className="theme-input"
              >
                <option value="">Toutes</option>
                <option value="CREATE">Création</option>
                <option value="UPDATE">Modification</option>
                <option value="DELETE">Suppression</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold theme-text mb-2 block">Entité</label>
              <select
                value={filterEntite}
                onChange={(e) => {
                  setFilterEntite(e.target.value as EntiteType | '')
                  setPage(1)
                }}
                className="theme-input"
              >
                <option value="">Toutes</option>
                <option value="artiste">Artiste</option>
                <option value="chanson">Chanson</option>
                <option value="album">Album</option>
                <option value="article">Article</option>
                <option value="utilisateur">Utilisateur</option>
                <option value="evenement">Événement</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => {
                  setFilterAction('')
                  setFilterEntite('')
                  setPage(1)
                }}
                className="w-full px-4 py-2 rounded-lg theme-hover transition-colors theme-text"
              >
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="theme-card p-6">
        {loading ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Chargement...</p>
          </div>
        ) : historique.length === 0 ? (
          <div className="text-center py-12">
            <History size={48} className="mx-auto mb-4 theme-text-muted" />
            <p className="theme-text-muted">Aucune modification enregistrée</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto hidden md:block">
              <table className="w-full">
                <thead className="theme-divider border-b">
                  <tr className="text-left text-sm theme-text-muted">
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Admin</th>
                    <th className="pb-3 font-medium">Action</th>
                    <th className="pb-3 font-medium">Entité</th>
                    <th className="pb-3 font-medium">Nom</th>
                    <th className="pb-3 font-medium">Détails</th>
                  </tr>
                </thead>
                <tbody className="theme-divider divide-y">
                  {historique.map((item) => (
                    <tr key={item.id} className="theme-hover">
                      <td className="py-4 text-sm theme-text-muted">
                        {formatDate(item.dateAction)}
                      </td>
                      <td className="py-4">
                        <div>
                          <div className="font-medium theme-text text-sm">{item.utilisateur.nom}</div>
                          <div className="text-xs theme-text-muted">{item.utilisateur.email}</div>
                        </div>
                      </td>
                      <td className="py-4">
                        {getActionBadge(item.action)}
                      </td>
                      <td className="py-4 theme-text">
                        {getEntiteLabel(item.entite)}
                      </td>
                      <td className="py-4 theme-text font-medium">
                        {item.nomEntite}
                      </td>
                      <td className="py-4">
                        {item.details && (
                          <button
                            onClick={() => openDetails(item)}
                            className="flex items-center gap-1 text-sm theme-text-accent hover:opacity-80 transition"
                          >
                            <Eye size={14} />
                            Voir
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cartes (mobile) */}
            <div className="md:hidden space-y-3">
              {historique.map((item) => (
                <div key={item.id} className="theme-card p-4 border theme-divider">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {getActionBadge(item.action)}
                        <span className="theme-text text-sm">{getEntiteLabel(item.entite)}</span>
                      </div>
                      <p className="theme-text font-medium text-sm mt-1 truncate">{item.nomEntite}</p>
                      <p className="text-xs theme-text-muted mt-1">{formatDate(item.dateAction)}</p>
                      <p className="text-xs theme-text-muted truncate">
                        {item.utilisateur.nom} · {item.utilisateur.email}
                      </p>
                    </div>
                    {item.details && (
                      <button
                        onClick={() => openDetails(item)}
                        className="flex items-center gap-1 text-sm theme-text-accent hover:opacity-80 transition flex-shrink-0"
                      >
                        <Eye size={14} />
                        Voir
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-6 theme-divider border-t">
                <p className="text-sm theme-text-muted">
                  Page {page} sur {totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-lg theme-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded-lg theme-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal Détails */}
      {showDetailsModal && selectedItem && (
        <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-black bg-opacity-50 animate-fade-in">
          <div className="theme-card shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden animate-scale-in flex flex-col">
            {/* Header */}
            <div className="p-6 theme-divider border-b">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold theme-text">Détails de la modification</h2>
                  <p className="text-sm theme-text-muted mt-1">
                    {getEntiteLabel(selectedItem.entite)} : {selectedItem.nomEntite}
                  </p>
                </div>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="theme-text-muted hover:text-[var(--text-primary)] transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold theme-text-muted">Action</label>
                  <div className="mt-1">{getActionBadge(selectedItem.action)}</div>
                </div>

                <div>
                  <label className="text-sm font-semibold theme-text-muted">Date</label>
                  <p className="theme-text mt-1">{formatDate(selectedItem.dateAction)}</p>
                </div>

                <div>
                  <label className="text-sm font-semibold theme-text-muted">Administrateur</label>
                  <p className="theme-text mt-1">
                    {selectedItem.utilisateur.nom} ({selectedItem.utilisateur.email})
                  </p>
                </div>

                {selectedItem.details && (
                  <div>
                    <label className="text-sm font-semibold theme-text-muted mb-2 block">Détails</label>
                    
                    {/* Message descriptif */}
                    {(() => {
                      const message = getModificationMessage(
                        selectedItem.details, 
                        selectedItem.entite, 
                        selectedItem.action
                      )
                      if (message) {
                        return (
                          <div className="mb-4 p-3 theme-card rounded">
                            <p className="theme-text text-sm">{message}</p>
                          </div>
                        )
                      }
                      return null
                    })()}

                    {selectedItem.action === 'UPDATE' && selectedItem.details.avant && selectedItem.details.apres && (
                      <div className="space-y-4">
                        {/* Afficher les champs modifiés */}
                        {selectedItem.details.champs && selectedItem.details.champs.length > 0 && (
                          <div>
                            <p className="text-sm theme-text-muted mb-2">Champs modifiés :</p>
                            <div className="flex flex-wrap gap-2 mb-4">
                              {selectedItem.details.champs.map((champ: string) => {
                                // Traduire les noms de champs
                                const translations: Record<string, string> = {
                                  nom: 'Nom',
                                  email: 'Email',
                                  bio: 'Biographie',
                                  biographie: 'Biographie',
                                  titre: 'Titre',
                                  description: 'Description',
                                  date_sortie: 'Date de sortie',
                                  date_evenement: 'Date de l\'événement',
                                  lieu: 'Lieu',
                                  contenu: 'Contenu',
                                  slug: 'URL',
                                  photo: 'Photo',
                                  image_url: 'Image',
                                  mot_de_passe: 'Mot de passe',
                                  photo_profil: 'Photo de profil',
                                  role: 'Rôle'
                                }
                                return (
                                  <span
                                    key={champ}
                                    className="px-3 py-1 rounded-full text-xs font-medium theme-card border theme-divider"
                                  >
                                    {translations[champ] || champ}
                                  </span>
                                )
                              })}
                            </div>
                          </div>
                        )}

                        {/* Comparaison avant/après */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="text-sm font-semibold theme-text mb-2 flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-red-500"></span>
                              Avant
                            </h4>
                            <div className="theme-card p-3 rounded space-y-2">
                              {(() => {
                                const formatted = formatDetailsForDisplay(
                                  selectedItem.details,
                                  selectedItem.entite,
                                  selectedItem.action
                                )
                                const avant = formatted?.avant || {}
                                
                                return Object.entries(avant).map(([key, value]) => (
                                  <div key={key} className="text-sm">
                                    <span className="theme-text-muted font-medium">{key}: </span>
                                    <span className="theme-text">
                                      {typeof value === 'string' && value.startsWith('[') 
                                        ? <em className="text-orange-500">{value}</em>
                                        : String(value || '-')
                                      }
                                    </span>
                                  </div>
                                ))
                              })()}
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold theme-text mb-2 flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-green-500"></span>
                              Après
                            </h4>
                            <div className="theme-card p-3 rounded space-y-2">
                              {(() => {
                                const formatted = formatDetailsForDisplay(
                                  selectedItem.details,
                                  selectedItem.entite,
                                  selectedItem.action
                                )
                                const apres = formatted?.apres || {}
                                
                                return Object.entries(apres).map(([key, value]) => (
                                  <div key={key} className="text-sm">
                                    <span className="theme-text-muted font-medium">{key}: </span>
                                    <span className="theme-text">
                                      {typeof value === 'string' && value.startsWith('[') 
                                        ? <em className="text-orange-500">{value}</em>
                                        : String(value || '-')
                                      }
                                    </span>
                                  </div>
                                ))
                              })()}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedItem.action === 'CREATE' && selectedItem.details.apres && (
                      <div className="theme-card p-4 rounded space-y-2">
                        {(() => {
                          const formatted = formatDetailsForDisplay(
                            selectedItem.details,
                            selectedItem.entite,
                            selectedItem.action
                          )
                          const apres = formatted?.apres || {}
                          
                          return Object.entries(apres).map(([key, value]) => (
                            <div key={key} className="text-sm">
                              <span className="theme-text-muted font-medium">{key}: </span>
                              <span className="theme-text">{String(value || '-')}</span>
                            </div>
                          ))
                        })()}
                      </div>
                    )}

                    {selectedItem.action === 'DELETE' && (
                      <div className="theme-card p-4 rounded">
                        {(() => {
                          const formatted = formatDetailsForDisplay(
                            selectedItem.details,
                            selectedItem.entite,
                            selectedItem.action
                          )
                          
                          if (selectedItem.entite === 'utilisateur') {
                            return (
                              <div className="space-y-2">
                                <p className="theme-text text-sm font-medium">{formatted.message}</p>
                                {formatted.email && (
                                  <p className="text-sm theme-text-muted">Email: {formatted.email}</p>
                                )}
                                {formatted.role && (
                                  <p className="text-sm theme-text-muted">Rôle: {formatted.role}</p>
                                )}
                              </div>
                            )
                          }
                          
                          const avant = formatted?.avant || selectedItem.details.avant || {}
                          return Object.entries(avant).map(([key, value]) => (
                            <div key={key} className="text-sm">
                              <span className="theme-text-muted font-medium">{key}: </span>
                              <span className="theme-text">{String(value || '-')}</span>
                            </div>
                          ))
                        })()}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 theme-divider border-t">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="w-full px-6 py-2 text-white rounded-lg transition-all font-semibold"
                style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
