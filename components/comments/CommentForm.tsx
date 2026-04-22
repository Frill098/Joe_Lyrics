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
      <div className="bg-gray-800/30 rounded-lg p-6 text-center">
        <p className="text-gray-400 mb-4">
          Vous devez être connecté pour laisser un commentaire
        </p>
        <button
          onClick={() => router.push('/auth/login')}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
        >
          Se connecter
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-800/30 rounded-lg p-6">
      {replyTo && (
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-gray-400">
            En réponse à <span className="text-blue-400 font-semibold">{replyTo.userName}</span>
          </p>
          {onCancelReply && (
            <button
              type="button"
              onClick={onCancelReply}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Annuler
            </button>
          )}
        </div>
      )}

      <div className="flex gap-4">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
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
            className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 resize-none"
            disabled={loading}
          />

          <div className="flex items-center justify-between mt-3">
            <p className="text-xs text-gray-500">
              {contenu.length}/500 caractères
            </p>
            <button
              type="submit"
              disabled={loading || !contenu.trim() || contenu.length > 500}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Envoi...' : (replyTo ? 'Répondre' : 'Commenter')}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
