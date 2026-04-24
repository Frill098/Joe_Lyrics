'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/lib/toast'

interface CommentFormProps {
  chansonId: number
  onCommentAdded: () => void
  replyTo?: {
    id: number
    userName: string
  }
  onCancelReply?: () => void
}

export default function CommentForm({
  chansonId,
  onCommentAdded,
  replyTo,
  onCancelReply
}: CommentFormProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const toast = useToast()
  const [contenu, setContenu] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!session) {
      toast.warning('Vous devez être connecté pour commenter')
      router.push('/auth/login')
      return
    }

    if (!contenu.trim()) {
      toast.error('Le commentaire ne peut pas être vide')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/commentaires', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contenu: contenu.trim(),
          id_chanson: chansonId,
          id_parent: replyTo?.id || null
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Erreur lors de l\'ajout du commentaire')
      }

      toast.success('Commentaire ajouté avec succès')
      setContenu('')
      onCommentAdded()
      if (onCancelReply) onCancelReply()
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de l\'ajout du commentaire')
    } finally {
      setLoading(false)
    }
  }

  if (!session) {
    return (
      <div className="theme-card p-6 text-center">
        <p className="theme-text-muted mb-4">
          Vous devez être connecté pour laisser un commentaire
        </p>
        <button
          onClick={() => router.push('/auth/login')}
          className="px-6 py-2 rounded-lg transition-colors text-white font-semibold"
          style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
        >
          Se connecter
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="theme-card p-6">
      {replyTo && (
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm theme-text-muted">
            En réponse à <span className="theme-text-accent font-semibold">{replyTo.userName}</span>
          </p>
          {onCancelReply && (
            <button
              type="button"
              onClick={onCancelReply}
              className="text-sm theme-text-muted hover:theme-text transition-colors"
            >
              Annuler
            </button>
          )}
        </div>
      )}

      <div className="flex gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
             style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
          <span className="text-white font-semibold">
            {session.user?.name?.charAt(0).toUpperCase() || 'U'}
          </span>
        </div>

        <div className="flex-1">
          <textarea
            value={contenu}
            onChange={(e) => setContenu(e.target.value)}
            placeholder={replyTo ? 'Écrivez votre réponse...' : 'Partagez votre avis sur cette chanson...'}
            rows={3}
            className="theme-input resize-none"
            disabled={loading}
          />

          <div className="flex items-center justify-between mt-3">
            <p className="text-xs theme-text-faint">
              {contenu.length}/500 caractères
            </p>
            <button
              type="submit"
              disabled={loading || !contenu.trim() || contenu.length > 500}
              className="px-6 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-white"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              {loading ? 'Envoi...' : (replyTo ? 'Répondre' : 'Commenter')}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
