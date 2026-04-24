'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import ArtisteFormModal from '@/components/modals/ArtisteFormModal'
import DeleteConfirmModal from '@/components/modals/DeleteConfirmModal'

export default function ArtistesTab() {
  const toast = useToast()
  const [searchQuery, setSearchQuery] = useState('')
  const [artistes, setArtistes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modal states
  const [showFormModal, setShowFormModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedArtiste, setSelectedArtiste] = useState<any>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetchArtistes()
  }, [])

  const fetchArtistes = async () => {
    try {
      const response = await fetch('/api/artistes')
      if (response.ok) {
        const data = await response.json()
        setArtistes(data.data || [])
      }
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement des artistes')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setSelectedArtiste(null)
    setShowFormModal(true)
  }

  const handleEdit = (artiste: any) => {
    setSelectedArtiste(artiste)
    setShowFormModal(true)
  }

  const handleDeleteClick = (artiste: any) => {
    setSelectedArtiste(artiste)
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedArtiste) return

    setDeleting(true)
    try {
      const response = await fetch(`/api/artistes/${selectedArtiste.slug}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Erreur lors de la suppression')
      }

      toast.success('Artiste supprimé avec succès')
      setShowDeleteModal(false)
      setSelectedArtiste(null)
      fetchArtistes()
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la suppression')
    } finally {
      setDeleting(false)
    }
  }

  const filteredArtistes = artistes.filter(artiste =>
    artiste.nom.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Gestion des Artistes</h1>

      <div className="bg-gray-800/50 rounded-xl shadow-sm p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1 max-w-md">
            <input
              type="text"
              placeholder="Rechercher un artiste..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent placeholder-gray-400"
            />
          </div>
          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 flex items-center gap-2 font-semibold"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ajouter un artiste
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Chargement...</p>
          </div>
        ) : filteredArtistes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Aucun artiste trouvé</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-700">
                <tr className="text-left text-sm text-gray-400">
                  <th className="pb-3 font-medium">Nom</th>
                  <th className="pb-3 font-medium">Biographie</th>
                  <th className="pb-3 font-medium">Contenu</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredArtistes.map((artiste) => (
                  <tr key={artiste.id_artiste} className="hover:bg-gray-700/50">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {artiste.nom.charAt(0)}
                        </div>
                        <span className="font-medium text-white">{artiste.nom}</span>
                      </div>
                    </td>
                    <td className="py-4 text-gray-400 max-w-xs truncate">
                      {artiste.biographie || 'Aucune biographie'}
                    </td>
                    <td className="py-4 text-gray-400">
                      {artiste._count?.albums || 0} albums · {artiste._count?.chansons || 0} chansons
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(artiste)}
                          className="p-2 hover:bg-teal-500/20 rounded text-teal-400"
                          title="Modifier"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteClick(artiste)}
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
        )}
      </div>

      {/* Modals */}
      <ArtisteFormModal
        isOpen={showFormModal}
        onClose={() => {
          setShowFormModal(false)
          setSelectedArtiste(null)
        }}
        onSuccess={fetchArtistes}
        artiste={selectedArtiste}
      />

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false)
          setSelectedArtiste(null)
        }}
        onConfirm={handleDeleteConfirm}
        itemType="artiste"
        itemName={selectedArtiste?.nom || ''}
        loading={deleting}
        additionalWarning="Tous les albums et chansons associés seront également supprimés."
      />
    </div>
  )
}
