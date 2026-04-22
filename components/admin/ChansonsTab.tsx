'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import ChansonFormModal from '@/components/modals/ChansonFormModal'
import DeleteConfirmModal from '@/components/modals/DeleteConfirmModal'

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

  useEffect(() => {
    fetchChansons()
  }, [])

  const fetchChansons = async () => {
    try {
      const response = await fetch('/api/chansons')
      if (response.ok) {
        const data = await response.json()
        setChansons(data.data || [])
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
      <h1 className="text-3xl font-bold mb-8">Gestion des Chansons</h1>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1 max-w-md">
            <input
              type="text"
              placeholder="Rechercher une chanson..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ajouter une chanson
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Chargement...</p>
          </div>
        ) : filteredChansons.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Aucune chanson trouvée</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr className="text-left text-sm text-gray-600">
                  <th className="pb-3 font-medium">Titre</th>
                  <th className="pb-3 font-medium">Artiste</th>
                  <th className="pb-3 font-medium">Album</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">YouTube</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredChansons.map((chanson) => (
                  <tr key={chanson.id_chanson} className="hover:bg-gray-50">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded flex items-center justify-center text-white">
                          🎵
                        </div>
                        <span className="font-medium">{chanson.titre}</span>
                      </div>
                    </td>
                    <td className="py-4 text-gray-600">{chanson.artiste.nom}</td>
                    <td className="py-4 text-gray-600">
                      {chanson.album?.titre || '-'}
                    </td>
                    <td className="py-4">
                      {chanson.est_single ? (
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                          Single
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                          Album
                        </span>
                      )}
                    </td>
                    <td className="py-4">
                      {chanson.youtube_url ? (
                        <span className="text-green-600">✓</span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(chanson)}
                          className="p-2 hover:bg-blue-50 rounded text-blue-600"
                          title="Modifier"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteClick(chanson)}
                          className="p-2 hover:bg-red-50 rounded text-red-600"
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
    </div>
  )
}
