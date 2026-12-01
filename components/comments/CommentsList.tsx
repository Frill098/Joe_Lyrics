'use client'

import { useState, useEffect, useCallback } from 'react'
import { MessageCircle, Loader2 } from 'lucide-react'
import CommentForm from './CommentForm'
import CommentItem from './CommentItem'
import { apiErrorMessage, readJson } from '@/lib/api-client'

interface CommentsListProps {
  chansonId: number
}

type SortOrder = 'recent' | 'oldest'

interface CommentData {
  id_commentaire: number
  id_utilisateur: number
  contenu: string
  date_commentaire: string
  utilisateur: { id_utilisateur: number; nom: string; photo_profil?: string | null }
}

export default function CommentsList({ chansonId }: CommentsListProps) {
  const [comments, setComments] = useState<CommentData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortOrder>('recent')
  const [reloadKey, setReloadKey] = useState(0)

  const reload = useCallback(() => setReloadKey(k => k + 1), [])

  useEffect(() => {
    // Annule la requête précédente si le tri change pendant le chargement
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    fetch(`/api/commentaires?chanson_id=${chansonId}&sort=${sortBy}`, { signal: controller.signal })
      .then(async response => {
        const data = await readJson(response)
        if (!response.ok) throw new Error(apiErrorMessage(data) || 'Chargement impossible')
        setComments((data as { data?: CommentData[] })?.data ?? [])
      })
      .catch(err => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Chargement impossible')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [chansonId, sortBy, reloadKey])

  return (
    <section className="space-y-6" aria-labelledby="comments-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="comments-title" className="text-xl sm:text-2xl font-bold theme-text">
          Commentaires {!loading && !error && <span className="theme-text-muted font-normal">({comments.length})</span>}
        </h2>

        <label className="flex items-center gap-2 text-sm theme-text-muted">
          <span className="sr-only sm:not-sr-only">Trier :</span>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as SortOrder)}
            className="theme-input !w-auto !py-2"
          >
            <option value="recent">Plus récents</option>
            <option value="oldest">Plus anciens</option>
          </select>
        </label>
      </div>

      <CommentForm chansonId={chansonId} onCommentAdded={reload} />

      {loading ? (
        <div className="flex justify-center py-10" role="status">
          <Loader2 className="animate-spin theme-text-accent" size={28} aria-hidden="true" />
          <span className="sr-only">Chargement des commentaires…</span>
        </div>
      ) : error ? (
        <div className="theme-card p-6 text-center" role="alert">
          <p className="theme-text mb-3">{error}</p>
          <button type="button" onClick={reload} className="btn-secondary">Réessayer</button>
        </div>
      ) : comments.length === 0 ? (
        <div className="theme-card p-10 text-center">
          <MessageCircle className="w-10 h-10 mx-auto mb-3 theme-text-faint" aria-hidden="true" />
          <h3 className="text-lg font-bold mb-1 theme-text">Aucun commentaire</h3>
          <p className="theme-text-muted text-sm">Soyez le premier à partager votre avis sur cette chanson !</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {comments.map(comment => (
            <li key={comment.id_commentaire}>
              <CommentItem comment={comment} onDelete={reload} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
