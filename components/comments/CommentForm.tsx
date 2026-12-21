'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Loader2, Send } from 'lucide-react'
import { useToast } from '@/lib/toast'
import { apiErrorMessage, readJson } from '@/lib/api-client'

const MAX_LENGTH = 1000

interface CommentFormProps {
  chansonId: number
  onCommentAdded: () => void
}

export default function CommentForm({ chansonId, onCommentAdded }: CommentFormProps) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const toast = useToast()
  const [contenu, setContenu] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading || !contenu.trim()) return

    setLoading(true)
    try {
      // L'auteur est déterminé par la session côté serveur
      const response = await fetch('/api/commentaires', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contenu: contenu.trim(), id_chanson: chansonId }),
      })
      if (!response.ok) {
        throw new Error(apiErrorMessage(await readJson(response)) || 'Erreur lors de l\'ajout du commentaire')
      }
      toast.success('Commentaire publié')
      setContenu('')
      onCommentAdded()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erreur lors de l\'ajout du commentaire')
    } finally {
      setLoading(false)
    }
  }

  if (!session) {
    return (
      <div className="theme-card p-6 text-center">
        <p className="theme-text-muted mb-4">Connectez-vous pour laisser un commentaire.</p>
        <Link href={`/auth/login?callbackUrl=${encodeURIComponent(pathname)}`} className="btn-primary">
          Se connecter
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="theme-card p-4 sm:p-6">
      <div className="flex gap-3 sm:gap-4">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-gradient-to-br from-teal-600 to-teal-400"
          aria-hidden="true"
        >
          <span className="text-white font-semibold">{session.user?.name?.charAt(0).toUpperCase() || 'U'}</span>
        </div>

        <div className="flex-1 min-w-0">
          <label htmlFor={`comment-${chansonId}`} className="sr-only">Votre commentaire</label>
          <textarea
            id={`comment-${chansonId}`}
            value={contenu}
            onChange={e => setContenu(e.target.value)}
            placeholder="Partagez votre avis sur cette chanson…"
            rows={3}
            maxLength={MAX_LENGTH}
            className="theme-input resize-none"
            disabled={loading}
          />

          <div className="flex items-center justify-between gap-3 mt-3">
            <p className="text-xs theme-text-faint" aria-live="polite">
              {contenu.length}/{MAX_LENGTH}
            </p>
            <button type="submit" disabled={loading || !contenu.trim()} className="btn-primary !min-h-[40px] !py-2">
              {loading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
              {loading ? 'Envoi…' : 'Publier'}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
