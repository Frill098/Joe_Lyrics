'use client'

import ConfirmDialog from './ConfirmDialog'
import { AlertTriangle } from 'lucide-react'

interface DeleteConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  itemType: 'artiste' | 'album' | 'chanson' | 'commentaire' | 'article' | 'événement'
  itemName: string
  loading?: boolean
  additionalWarning?: string
}

export default function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  itemType,
  itemName,
  loading = false,
  additionalWarning
}: DeleteConfirmModalProps) {
  const typeLabels = {
    artiste: "l'artiste",
    album: "l'album",
    chanson: 'la chanson',
    commentaire: 'le commentaire',
    article: "l'article",
    événement: "l'événement"
  }

  const message = (
    <div className="space-y-3">
      <p>
        Êtes-vous sûr de vouloir supprimer {typeLabels[itemType]}{' '}
        <span className="font-semibold theme-text">"{itemName}"</span> ?
      </p>
      
      {additionalWarning && (
        <div className="p-3 bg-danger/10 border border-danger rounded-lg">
          <p className="text-sm text-danger">
            <span className="inline-flex items-center gap-1 font-semibold"><AlertTriangle size={14} /> Attention :</span> {additionalWarning}
          </p>
        </div>
      )}
      
      <p className="text-sm theme-text-muted">
        Cette action est irréversible et ne peut pas être annulée.
      </p>
    </div>
  )

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Confirmer la suppression"
      message={message}
      confirmText="Supprimer définitivement"
      cancelText="Annuler"
      type="danger"
      loading={loading}
    />
  )
}
