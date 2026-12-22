'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Bell, Check, CheckCheck, Trash2, Filter, Disc3, Music2, Calendar, MessageSquare } from 'lucide-react'
import { useToast } from '@/lib/toast'
import { LoadingRegion, Skeleton, SkeletonTrackList } from '@/components/ui/skeleton'

interface Notification {
  id_notification: number
  type: string
  titre: string
  message: string
  lien: string | null
  lu: boolean
  date_creation: string
}

export default function NotificationsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const toast = useToast()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  // BUG-22 : la requête est annulée au changement de filtre. Sans cela, la réponse lente
  // du filtre précédent pouvait arriver après et écraser la liste affichée.
  const fetchNotifications = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    try {
      const url = filter === 'unread'
        ? '/api/notifications?limit=50&non_lues=true'
        : '/api/notifications?limit=50'

      const response = await fetch(url, { signal })
      if (response.ok) {
        const data = await response.json()
        setNotifications(data.data?.notifications ?? [])
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      console.error('Erreur lors du chargement des notifications:', error)
      toast.error('Erreur lors du chargement des notifications')
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [filter, toast])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
      return
    }
    if (status !== 'authenticated') return

    const controller = new AbortController()
    fetchNotifications(controller.signal)
    return () => controller.abort()
  }, [status, fetchNotifications, router])

  const markAsRead = async (ids: number[]) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids })
      })

      if (response.ok) {
        fetchNotifications()
        toast.success('Notification marquée comme lue')
      }
    } catch (error) {
      console.error('Erreur lors du marquage comme lu:', error)
      toast.error('Erreur lors du marquage')
    }
  }

  const markAllAsRead = async () => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tout_marquer: true })
      })

      if (response.ok) {
        fetchNotifications()
        toast.success('Toutes les notifications ont été marquées comme lues')
      }
    } catch (error) {
      console.error('Erreur lors du marquage de toutes les notifications:', error)
      toast.error('Erreur lors du marquage')
    }
  }

  const deleteNotification = async (id: number) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [id] })
      })

      if (response.ok) {
        fetchNotifications()
        toast.success('Notification supprimée')
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      toast.error('Erreur lors de la suppression')
    }
  }

  const deleteAllRead = async () => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer toutes les notifications lues ?')) {
      return
    }

    try {
      const response = await fetch('/api/notifications', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tout_supprimer: true })
      })

      if (response.ok) {
        fetchNotifications()
        toast.success('Toutes les notifications lues ont été supprimées')
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      toast.error('Erreur lors de la suppression')
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'À l\'instant'
    if (diffMins < 60) return `Il y a ${diffMins} min`
    if (diffHours < 24) return `Il y a ${diffHours}h`
    if (diffDays < 7) return `Il y a ${diffDays}j`
    
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'NOUVEL_ALBUM':
        return <Disc3 size={20} />
      case 'NOUVELLE_CHANSON':
        return <Music2 size={20} />
      case 'NOUVEL_EVENEMENT':
        return <Calendar size={20} />
      case 'NOUVEAU_COMMENTAIRE':
        return <MessageSquare size={20} />
      default:
        return <Bell size={20} />
    }
  }

  if (status === 'loading' || loading) {
    return (
      <LoadingRegion className="container mx-auto px-4 py-8 max-w-4xl">
        <Skeleton className="h-8 sm:h-10 w-56 mb-6" />
        <SkeletonTrackList count={6} />
      </LoadingRegion>
    )
  }

  const unreadCount = notifications.filter(n => !n.lu).length

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 theme-text">
            Notifications
          </h1>
          <p className="theme-text-muted">
            {unreadCount > 0 
              ? `Vous avez ${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}`
              : 'Aucune notification non lue'
            }
          </p>
        </div>

        {/* Actions Bar */}
        <div className="theme-card p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
          {/* Filters */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 theme-text-muted" />
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'all'
                  ? 'bg-accent text-accent-contrast'
                  : 'theme-text-muted hover:bg-subtle'
              }`}
            >
              Toutes
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'unread'
                  ? 'bg-accent text-accent-contrast'
                  : 'theme-text-muted hover:bg-subtle'
              }`}
            >
              Non lues ({unreadCount})
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-2 px-4 py-2 rounded-lg theme-text-muted hover:bg-subtle transition"
              >
                <CheckCheck className="w-4 h-4" />
                <span className="hidden sm:inline">Tout marquer comme lu</span>
              </button>
            )}
            {notifications.some(n => n.lu) && (
              <button
                onClick={deleteAllRead}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-danger hover:bg-danger/10 transition"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Supprimer les lues</span>
              </button>
            )}
          </div>
        </div>

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <div className="theme-card p-12 text-center">
            <Bell className="w-16 h-16 mx-auto mb-4 theme-text-muted" />
            <h3 className="text-xl font-semibold mb-2 theme-text">
              {filter === 'unread' ? 'Aucune notification non lue' : 'Aucune notification'}
            </h3>
            <p className="theme-text-muted">
              {filter === 'unread' 
                ? 'Toutes vos notifications ont été lues'
                : 'Vous n\'avez pas encore de notifications'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif.id_notification}
                className={`theme-card p-4 transition-all ${
                  !notif.lu ? 'border-l-4 border-accent' : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="text-3xl flex-shrink-0">
                    {getNotificationIcon(notif.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {notif.lien ? (
                      <Link
                        href={notif.lien}
                        onClick={() => {
                          if (!notif.lu) {
                            markAsRead([notif.id_notification])
                          }
                        }}
                        className="block"
                      >
                        <h3 className="font-semibold theme-text mb-1 hover:text-accent-ink transition">
                          {notif.titre}
                        </h3>
                        <p className="theme-text-muted mb-2">
                          {notif.message}
                        </p>
                        <p className="text-xs theme-text-muted">
                          {formatDate(notif.date_creation)}
                        </p>
                      </Link>
                    ) : (
                      <>
                        <h3 className="font-semibold theme-text mb-1">
                          {notif.titre}
                        </h3>
                        <p className="theme-text-muted mb-2">
                          {notif.message}
                        </p>
                        <p className="text-xs theme-text-muted">
                          {formatDate(notif.date_creation)}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {!notif.lu && (
                      <button
                        onClick={() => markAsRead([notif.id_notification])}
                        className="p-2 rounded-lg hover:bg-subtle transition"
                        title="Marquer comme lu"
                      >
                        <Check className="w-5 h-5 theme-text-muted" />
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(notif.id_notification)}
                      className="p-2 rounded-lg hover:bg-danger/10 transition"
                      title="Supprimer"
                    >
                      <Trash2 className="w-5 h-5 text-danger" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
