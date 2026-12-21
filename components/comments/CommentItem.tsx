'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Trash2 } from 'lucide-react'
import { useToast } from '@/lib/toast'
import DeleteConfirmModal from '@/components/modals/DeleteConfirmModal'
import { apiErrorMessage, readJson } from '@/lib/api-client'

interface Comment {
  id_commentaire: number
  contenu: string
  date_commentaire: string
  utilisateur: {
    id_utilisateur: number
    nom: string
  }
}

interface CommentItemProps {
  comment: Comment
  onDelete: () => void
}

function formatRelativeDate(dateString: string): string {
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
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  })
}

export default function CommentItem({ comment, onDelete }: CommentItemProps) {
  const { data: session } = useSession()
  const toast = useToast()
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const isOwner = session?.user?.id === String(comment.utilisateur.id_utilisateur)
  const canDelete = isOwner || session?.user?.role === 'admin'

  const handleDelete = async () => {
    setDeleting(true)
    try {
      const response = await fetch(`/api/commentaires/${comment.id_commentaire}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error(apiErrorMessage(await readJson(response)) || 'Erreur lors de la suppression')
      }
      toast.success('Commentaire supprimé')
      setShowDeleteModal(false)
      onDelete()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erreur lors de la suppression')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <article className="flex gap-3 sm:gap-4">
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-gradient-to-br from-teal-600 to-teal-400"
        aria-hidden="true"
      >
        <span className="text-white font-semibold">{comment.utilisateur.nom.charAt(0).toUpperCase()}</span>
      </div>

      <div className="flex-1 min-w-0 theme-card p-4">
        <header className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold theme-text">{comment.utilisateur.nom}</span>
            <time dateTime={comment.date_commentaire} className="text-xs theme-text-faint">
              {formatRelativeDate(comment.date_commentaire)}
            </time>
          </div>

          {canDelete && (
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="w-9 h-9 -m-2 flex items-center justify-center rounded-lg theme-text-muted hover:text-red-500 transition-colors"
              aria-label={`Supprimer le commentaire de ${comment.utilisateur.nom}`}
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          )}
        </header>

        <p className="theme-text-muted whitespace-pre-wrap break-words">{comment.contenu}</p>
      </div>

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        itemType="commentaire"
        itemName={`de ${comment.utilisateur.nom}`}
        loading={deleting}
      />
    </article>
  )
}
