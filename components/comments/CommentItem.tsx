'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useToast } from '@/lib/toast'
import DeleteConfirmModal from '@/components/modals/DeleteConfirmModal'

interface Comment {
  id_commentaire: number
  contenu: string
  date_commentaire: string
  utilisateur: {
    id_utilisateur: number
    nom: string
  }
  reponses?: Comment[]
}

interface CommentItemProps {
  comment: Comment
  onReply: (commentId: number, userName: string) => void
  onDelete: () => void
  level?: number
}

export default function CommentItem({
  comment,
  onReply,
  onDelete,
  level = 0
}: CommentItemProps) {
  const { data: session } = useSession()
  const toast = useToast()
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showReplies, setShowReplies] = useState(true)

  const isOwner = session?.user?.id === String(comment.utilisateur.id_utilisateur)
  const isAdmin = session?.user?.role === 'admin'
  const canDelete = isOwner || isAdmin

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return 'À l\'instant'
    if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`
    if (diffInMinutes < 1440) return `Il y a ${Math.floor(diffInMinutes / 60)} h`
    if (diffInMinutes < 10080) return `Il y a ${Math.floor(diffInMinutes / 1440)} j`
    
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      const response = await fetch(`/api/commentaires/${comment.id_commentaire}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Erreur lors de la suppression')
      }

      toast.success('Commentaire supprimé')
      setShowDeleteModal(false)
      onDelete()
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la suppression')
    } finally {
      setDeleting(false)
    }
  }

  const maxLevel = 2 // Limite de profondeur des réponses

  return (
    <div className={`${level > 0 ? 'ml-12 mt-4' : ''}`}>
      <div className="flex gap-4">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
             style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
          <span className="text-white font-semibold">
            {comment.utilisateur.nom.charAt(0).toUpperCase()}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="theme-card p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold theme-text">
                  {comment.utilisateur.nom}
                </span>
                <span className="text-xs theme-text-faint">
                  {formatDate(comment.date_commentaire)}
                </span>
              </div>

              {canDelete && (
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="theme-text-muted hover:text-red-500 transition-colors"
                  title="Supprimer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>

            <p className="theme-text-muted whitespace-pre-wrap">{comment.contenu}</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4 mt-2 ml-4">
            {level < maxLevel && session && (
              <button
                onClick={() => onReply(comment.id_commentaire, comment.utilisateur.nom)}
                className="text-sm theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
                Répondre
              </button>
            )}

            {comment.reponses && comment.reponses.length > 0 && (
              <button
                onClick={() => setShowReplies(!showReplies)}
                className="text-sm theme-text-muted hover:theme-text transition-colors flex items-center gap-1"
              >
                <svg
                  className={`w-4 h-4 transition-transform ${showReplies ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
                {comment.reponses.length} {comment.reponses.length > 1 ? 'réponses' : 'réponse'}
              </button>
            )}
          </div>

          {/* Replies */}
          {showReplies && comment.reponses && comment.reponses.length > 0 && (
            <div className="mt-4 space-y-4">
              {comment.reponses.map(reply => (
                <CommentItem
                  key={reply.id_commentaire}
                  comment={reply}
                  onReply={onReply}
                  onDelete={onDelete}
                  level={level + 1}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        itemType="commentaire"
        itemName={`de ${comment.utilisateur.nom}`}
        loading={deleting}
      />
    </div>
  )
}
