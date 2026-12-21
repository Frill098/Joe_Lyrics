'use client'

import { useState, useEffect } from 'react'
import { Disc3 } from 'lucide-react'
import { useToast } from '@/lib/toast'
import AlbumFormModal from '@/components/modals/AlbumFormModal'
import DeleteConfirmModal from '@/components/modals/DeleteConfirmModal'
import { apiErrorMessage } from '@/lib/api-client'

export default function AlbumsTab() {
  const toast = useToast()
  const [searchQuery, setSearchQuery] = useState('')
  const [albums, setAlbums] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modal states
  const [showFormModal, setShowFormModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedAlbum, setSelectedAlbum] = useState<any>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetchAlbums()
  }, [])

  const fetchAlbums = async () => {
    try {
      const response = await fetch('/api/albums')
      if (response.ok) {
        const data = await response.json()
        setAlbums(data.data || [])
      }
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement des albums')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setSelectedAlbum(null)
    setShowFormModal(true)
  }

  const handleEdit = (album: any) => {
    setSelectedAlbum(album)
    setShowFormModal(true)
  }

  const handleDeleteClick = (album: any) => {
    setSelectedAlbum(album)
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedAlbum) return

    setDeleting(true)
    try {
      const response = await fetch(`/api/albums/${selectedAlbum.slug}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(apiErrorMessage(data) || 'Erreur lors de la suppression')
      }

      toast.success('Album supprimé avec succès')
      setShowDeleteModal(false)
      setSelectedAlbum(null)
      fetchAlbums()
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la suppression')
    } finally {
      setDeleting(false)
    }
  }

  const filteredAlbums = albums.filter(album =>
    album.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
    album.artiste.nom.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 theme-text">Gestion des Albums</h1>

      <div className="theme-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1 max-w-md">
            <input
              type="text"
              placeholder="Rechercher un album..."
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
            Ajouter un album
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Chargement...</p>
          </div>
        ) : filteredAlbums.length === 0 ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Aucun album trouvé</p>
          </div>
        ) : (
          <>
          <div className="overflow-x-auto hidden md:block">
            <table className="w-full">
              <thead className="theme-divider border-b">
                <tr className="text-left text-sm theme-text-muted">
                  <th className="pb-3 font-medium">Titre</th>
                  <th className="pb-3 font-medium">Artiste</th>
                  <th className="pb-3 font-medium">Année</th>
                  <th className="pb-3 font-medium">Chansons</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="theme-divider divide-y">
                {filteredAlbums.map((album) => (
                  <tr key={album.id_album} className="theme-hover">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded flex items-center justify-center text-white"
                             style={{ background: 'linear-gradient(135deg, #A855F7, #EC4899)' }}>
                          <Disc3 size={18} />
                        </div>
                        <span className="font-medium theme-text">{album.titre}</span>
                      </div>
                    </td>
                    <td className="py-4 theme-text-muted">{album.artiste.nom}</td>
                    <td className="py-4 theme-text-muted">{album.annee_sortie}</td>
                    <td className="py-4 theme-text-muted">{album._count?.chansons || 0}</td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(album)}
                          className="p-2 hover:bg-[var(--primary)]/20 rounded theme-text-accent"
                          title="Modifier"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteClick(album)}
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
            {filteredAlbums.map((album) => (
              <div key={album.id_album} className="theme-card p-4 border theme-divider">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded flex items-center justify-center text-white flex-shrink-0"
                         style={{ background: 'linear-gradient(135deg, #A855F7, #EC4899)' }}>
                      <Disc3 size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium theme-text truncate">{album.titre}</p>
                      <p className="theme-text-muted text-sm truncate">{album.artiste.nom}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => handleEdit(album)}
                      className="p-2 hover:bg-[var(--primary)]/20 rounded theme-text-accent"
                      title="Modifier"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDeleteClick(album)}
                      className="p-2 hover:bg-red-500/20 rounded text-red-400"
                      title="Supprimer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="flex gap-3 text-xs theme-text-muted mt-2">
                  <span>{album.annee_sortie}</span>
                  <span>{album._count?.chansons || 0} chansons</span>
                </div>
              </div>
            ))}
          </div>
          </>
        )}
      </div>

      {/* Modals */}
      <AlbumFormModal
        isOpen={showFormModal}
        onClose={() => {
          setShowFormModal(false)
          setSelectedAlbum(null)
        }}
        onSuccess={fetchAlbums}
        album={selectedAlbum}
      />

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false)
          setSelectedAlbum(null)
        }}
        onConfirm={handleDeleteConfirm}
        itemType="album"
        itemName={selectedAlbum?.titre || ''}
        loading={deleting}
        additionalWarning="Toutes les chansons de cet album seront également supprimées."
      />
    </div>
  )
}
