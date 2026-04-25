'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import CommentForm from './CommentForm'
import CommentItem from './CommentItem'
import { MessageCircle } from 'lucide-react'

interface CommentsListProps {
  chansonId: number
}

export default function CommentsList({ chansonId }: CommentsListProps) {
  const toast = useToast()
  const [comments, setComments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [replyTo, setReplyTo] = useState<{ id: number; userName: string } | null>(null)
  const [sortBy, setSortBy] = useState<'recent' | 'oldest'>('recent')

  useEffect(() => {
    fetchComments()
  }, [chansonId, sortBy])

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/commentaires?id_chanson=${chansonId}&sort=${sortBy}`)
      if (response.ok) {
        const data = await response.json()
        setComments(data.data || [])
      }
    } catch (error) {
      console.error('Erreur chargement commentaires:', error)
      toast.error('Erreur lors du chargement des commentaires')
    } finally {
      setLoading(false)
    }
  }

  const handleReply = (commentId: number, userName: string) => {
    setReplyTo({ id: commentId, userName })
    // Scroll to form
    document.getElementById('comment-form')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleCancelReply = () => {
    setReplyTo(null)
  }

  // Organiser les commentaires en arbre
  const organizeComments = (comments: any[]) => {
    const commentMap = new Map()
    const rootComments: any[] = []

    // Créer une map de tous les commentaires
    comments.forEach(comment => {
      commentMap.set(comment.id_commentaire, { ...comment, reponses: [] })
    })

    // Organiser en arbre
    comments.forEach(comment => {
      const commentWithReplies = commentMap.get(comment.id_commentaire)
      if (comment.id_parent) {
        const parent = commentMap.get(comment.id_parent)
        if (parent) {
          parent.reponses.push(commentWithReplies)
        }
      } else {
        rootComments.push(commentWithReplies)
      }
    })

    return rootComments
  }

  const organizedComments = organizeComments(comments)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold theme-text" style={{ fontFamily: 'Montserrat' }}>
          Commentaires ({comments.length})
        </h2>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'recent' | 'oldest')}
          className="theme-input !w-auto"
        >
          <option value="recent">Plus récents</option>
          <option value="oldest">Plus anciens</option>
        </select>
      </div>

      {/* Comment Form */}
      <div id="comment-form">
        <CommentForm
          chansonId={chansonId}
          onCommentAdded={fetchComments}
          replyTo={replyTo || undefined}
          onCancelReply={replyTo ? handleCancelReply : undefined}
        />
      </div>

      {/* Comments List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 mx-auto mb-4"
               style={{ borderColor: 'var(--primary)' }}></div>
          <p className="theme-text-muted">Chargement des commentaires...</p>
        </div>
      ) : organizedComments.length === 0 ? (
        <div className="theme-card p-12 text-center">
          <div className="mb-4 flex justify-center">
            <MessageCircle className="w-12 h-12 theme-text-muted" />
          </div>
          <h3 className="text-xl font-bold mb-2 theme-text">Aucun commentaire</h3>
          <p className="theme-text-muted">
            Soyez le premier à partager votre avis sur cette chanson !
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {organizedComments.map(comment => (
            <CommentItem
              key={comment.id_commentaire}
              comment={comment}
              onReply={handleReply}
              onDelete={fetchComments}
            />
          ))}
        </div>
      )}
    </div>
  )
}
