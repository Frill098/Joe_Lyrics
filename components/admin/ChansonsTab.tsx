'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import { FileText, Music2, Check } from 'lucide-react'
import ChansonFormModal from '@/components/modals/ChansonFormModal'
import DeleteConfirmModal from '@/components/modals/DeleteConfirmModal'
import LyricsEditorDrawer from '@/components/admin/LyricsEditorDrawer'

export default function ChansonsTab() {
  const toast = useToast()
  const [searchQuery, setSearchQuery] = useState('')
  const [chansons, setChansons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modal states
  const [showFormModal, setShowFormModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedChanson, setSelectedChanson] = useState<any>(null)
  const [deleting, setDeleting] = useState(false)
  const [editingLyricsId, setEditingLyricsId] = useState<number | null>(null)

  useEffect(() => {
    fetchChansons()
  }, [])

  const fetchChansons = async () => {
    try {
      const response = await fetch('/api/chansons?limit=1000')
      if (response.ok) {
        const data = await response.json()
        // L'API renvoie { chansons, pagination } ; rétrocompat si tableau plat
        setChansons(data.data?.chansons ?? (Array.isArray(data.data) ? data.data : []))
      }
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement des chansons')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setSelectedChanson(null)
    setShowFormModal(true)
  }

  const handleEdit = (chanson: any) => {
    setSelectedChanson(chanson)
    setShowFormModal(true)
  }

  const handleDeleteClick = (chanson: any) => {
    setSelectedChanson(chanson)
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedChanson) return

    setDeleting(true)
    try {
      const response = await fetch(`/api/chansons/${selectedChanson.slug}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Erreur lors de la suppression')
      }

      toast.success('Chanson supprimée avec succès')
      setShowDeleteModal(false)
      setSelectedChanson(null)
      fetchChansons()
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la suppression')
    } finally {
      setDeleting(false)
    }
  }

  const filteredChansons = chansons.filter(chanson =>
    chanson.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chanson.artiste.nom.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 theme-text">Gestion des Chansons</h1>

      <div className="theme-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1 max-w-md">
            <input
              type="text"
              placeholder="Rechercher une chanson..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="theme-input"
            />
          </div>
          <button
            onClick={handleAdd}
            className="px-4 py-2 text-white rounded-lg flex items-center gap-2 font-semibold transition-all"
            style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ajouter une chanson
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Chargement...</p>
          </div>
        ) : filteredChansons.length === 0 ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Aucune chanson trouvée</p>
          </div>
        ) : (
          <>
          <div className="overflow-x-auto hidden md:block">
            <table className="w-full">
              <thead className="theme-divider border-b">
                <tr className="text-left text-sm theme-text-muted">
                  <th className="pb-3 font-medium">Titre</th>
                  <th className="pb-3 font-medium">Artiste</th>
                  <th className="pb-3 font-medium">Album</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">YouTube</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="theme-divider divide-y">
                {filteredChansons.map((chanson) => (
                  <tr key={chanson.id_chanson} className="theme-hover">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded flex items-center justify-center text-white"
                             style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                          <Music2 size={18} />
                        </div>
                        <span className="font-medium theme-text">{chanson.titre}</span>
                      </div>
                    </td>
                    <td className="py-4 theme-text-muted">{chanson.artiste.nom}</td>
                    <td className="py-4 theme-text-muted">
                      {chanson.album?.titre || '-'}
                    </td>
                    <td className="py-4">
                      {chanson.est_single ? (
                        <span className="px-2 py-1 bg-purple-500/20 text-purple-500 rounded text-xs font-medium border border-purple-500/30">
                          Single
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded text-xs font-medium"
                              style={{ backgroundColor: 'rgba(13, 148, 136, 0.2)', color: 'var(--primary-text)', border: '1px solid rgba(13, 148, 136, 0.3)' }}>
                          Album
                        </span>
                      )}
                    </td>
                    <td className="py-4">
                      {chanson.youtube_url ? (
                        <Check size={16} className="text-green-500" />
                      ) : (
                        <span className="theme-text-faint">-</span>
                      )}
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingLyricsId(chanson.id_chanson)}
                          className="p-2 rounded-lg theme-hover transition"
                          title="Gérer les paroles"
                        >
                          <FileText size={16} className="theme-text-muted hover:text-teal-400" />
                        </button>
                        <button
                          onClick={() => handleEdit(chanson)}
                          className="p-2 hover:bg-[var(--primary)]/20 rounded theme-text-accent"
                          title="Modifier"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteClick(chanson)}
                          className="p-2 hover:bg-red-500/20 rounded text-red-400"
                          title="Supprimer"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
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
            {filteredChansons.map((chanson) => (
              <div key={chanson.id_chanson} className="theme-card p-4 border theme-divider">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded flex items-center justify-center text-white flex-shrink-0"
                         style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                      <Music2 size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium theme-text truncate">{chanson.titre}</p>
                      <p className="theme-text-muted text-sm truncate">
                        {chanson.artiste.nom}{chanson.album?.titre ? ` · ${chanson.album.titre}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => setEditingLyricsId(chanson.id_chanson)}
                      className="p-2 rounded-lg theme-hover transition"
                      title="Gérer les paroles"
                    >
                      <FileText size={16} className="theme-text-muted hover:text-teal-400" />
                    </button>
                    <button
                      onClick={() => handleEdit(chanson)}
                      className="p-2 hover:bg-[var(--primary)]/20 rounded theme-text-accent"
                      title="Modifier"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDeleteClick(chanson)}
                      className="p-2 hover:bg-red-500/20 rounded text-red-400"
                      title="Supprimer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  {chanson.est_single ? (
                    <span className="px-2 py-1 bg-purple-500/20 text-purple-500 rounded text-xs font-medium border border-purple-500/30">
                      Single
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded text-xs font-medium"
                          style={{ backgroundColor: 'rgba(13, 148, 136, 0.2)', color: 'var(--primary-text)', border: '1px solid rgba(13, 148, 136, 0.3)' }}>
                      Album
                    </span>
                  )}
                  <span className="text-xs theme-text-muted">
                    {chanson.youtube_url ? <span className="flex items-center gap-1"><Check size={12} className="text-green-500" />YouTube</span> : 'Pas de vidéo'}
                  </span>
                </div>
              </div>
            ))}
          </div>
          </>
        )}
      </div>

      {/* Modals */}
      <ChansonFormModal
        isOpen={showFormModal}
        onClose={() => {
          setShowFormModal(false)
          setSelectedChanson(null)
        }}
        onSuccess={fetchChansons}
        chanson={selectedChanson}
      />

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false)
          setSelectedChanson(null)
        }}
        onConfirm={handleDeleteConfirm}
        itemType="chanson"
        itemName={selectedChanson?.titre || ''}
        loading={deleting}
        additionalWarning="Les paroles et commentaires associés seront également supprimés."
      />

      {/* Drawer paroles */}
      {editingLyricsId && (
        <LyricsEditorDrawer
          chansonId={editingLyricsId}
          onClose={() => setEditingLyricsId(null)}
        />
      )}
    </div>
  )
}
