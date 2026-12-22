'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Bell, Check, Trash2, X, Disc3, Music2, Calendar, MessageSquare } from 'lucide-react'
import BottomSheet from '@/components/ui/BottomSheet'

/** Rafraîchissement des notifications : 60 s, suspendu quand l'onglet est caché (BUG-20) */
const NOTIFICATIONS_INTERVAL_MS = 60_000

interface Notification {
  id_notification: number
  type: string
  titre: string
  message: string
  lien: string | null
  lu: boolean
  date_creation: string
}

export default function NotificationBell() {
  const { data: session } = useSession()
  const userId = session?.user?.id
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [countNonLues, setCountNonLues] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  /**
   * Charge les notifications. `signal` permet d'ignorer une réponse devenue obsolète
   * (changement de session, démontage) — BUG-22.
   */
  const fetchNotifications = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch('/api/notifications?limit=10', { signal })
      if (!response.ok) return
      const data = await response.json()
      setNotifications(data.data?.notifications ?? [])
      setCountNonLues(data.data?.count_non_lues ?? 0)
    } catch (error) {
      // Requête annulée : ce n'est pas une erreur, la suivante prendra le relais
      if (error instanceof DOMException && error.name === 'AbortError') return
      console.error('Erreur lors du chargement des notifications:', error)
    }
  }, [])

  /**
   * BUG-20 : l'effet dépend de l'identifiant et non de l'objet `session`, dont la référence
   * change à chaque rafraîchissement — l'intervalle était détruit, recréé, et une requête
   * partait à chaque fois. Le rafraîchissement est aussi suspendu sur un onglet caché.
   */
  useEffect(() => {
    if (!userId) return

    const controller = new AbortController()
    let interval: ReturnType<typeof setInterval> | null = null

    const stop = () => {
      if (interval !== null) {
        clearInterval(interval)
        interval = null
      }
    }

    const start = () => {
      if (interval !== null) return
      interval = setInterval(() => fetchNotifications(controller.signal), NOTIFICATIONS_INTERVAL_MS)
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop()
        return
      }
      // De retour sur l'onglet : on rattrape tout de suite, puis on reprend le rythme
      fetchNotifications(controller.signal)
      start()
    }

    fetchNotifications(controller.signal)
    if (!document.hidden) start()
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      controller.abort()
    }
  }, [userId, fetchNotifications])

  const markAsRead = async (ids: number[]) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
      })
      if (response.ok) fetchNotifications()
    } catch (error) {
      console.error('Erreur lors du marquage comme lu:', error)
    }
  }

  const markAllAsRead = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tout_marquer: true }),
      })
      if (response.ok) fetchNotifications()
    } catch (error) {
      console.error('Erreur lors du marquage de toutes les notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteNotification = async (id: number) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [id] }),
      })
      if (response.ok) fetchNotifications()
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)
    if (diffMins < 1) return "À l'instant"
    if (diffMins < 60) return `Il y a ${diffMins} min`
    if (diffHours < 24) return `Il y a ${diffHours}h`
    if (diffDays < 7) return `Il y a ${diffDays}j`
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'NOUVEL_ALBUM': return <Disc3 size={16} />
      case 'NOUVELLE_CHANSON': return <Music2 size={16} />
      case 'NOUVEL_EVENEMENT': return <Calendar size={16} />
      case 'NOUVEAU_COMMENTAIRE': return <MessageSquare size={16} />
      default: return <Bell size={16} />
    }
  }

  if (!session?.user) return null

  const notifList = (
    <>
      {/* Filters header row */}
      <div className="flex items-center justify-between px-4 py-2 border-b theme-divider">
        <span className="text-sm theme-text-muted">
          {notifications.length === 0 ? 'Aucune notification' : `${countNonLues} non lue${countNonLues > 1 ? 's' : ''}`}
        </span>
        {countNonLues > 0 && (
          <button
            onClick={markAllAsRead}
            disabled={loading}
            className="text-sm text-accent-ink hover:text-accent-ink transition flex items-center gap-1"
          >
            <Check size={14} /> Tout lire
          </button>
        )}
      </div>

      {/* List */}
      <div>
        {notifications.length === 0 ? (
          <div className="p-8 text-center">
            <Bell className="w-12 h-12 mx-auto mb-3 theme-text-muted" />
            <p className="theme-text-muted">Aucune notification</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div
              key={notif.id_notification}
              className={`p-4 border-b theme-divider theme-hover transition ${
                !notif.lu ? 'bg-accent/50' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 theme-text-muted mt-0.5">
                  {getNotificationIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  {notif.lien ? (
                    <Link
                      href={notif.lien}
                      onClick={() => { if (!notif.lu) markAsRead([notif.id_notification]); setIsOpen(false) }}
                      className="block"
                    >
                      <h4 className="font-semibold theme-text text-sm mb-1 hover:text-accent-ink transition">{notif.titre}</h4>
                      <p className="text-sm theme-text-muted line-clamp-2">{notif.message}</p>
                      <p className="text-xs theme-text-faint mt-1">{formatDate(notif.date_creation)}</p>
                    </Link>
                  ) : (
                    <>
                      <h4 className="font-semibold theme-text text-sm mb-1">{notif.titre}</h4>
                      <p className="text-sm theme-text-muted line-clamp-2">{notif.message}</p>
                      <p className="text-xs theme-text-faint mt-1">{formatDate(notif.date_creation)}</p>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {!notif.lu && (
                    <button onClick={() => markAsRead([notif.id_notification])} className="p-1 rounded theme-hover transition" title="Marquer comme lu">
                      <Check className="w-4 h-4 theme-text-muted" />
                    </button>
                  )}
                  <button onClick={() => deleteNotification(notif.id_notification)} className="p-1 rounded theme-hover transition" title="Supprimer">
                    <Trash2 className="w-4 h-4 theme-text-muted" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {notifications.length > 0 && (
        <div className="p-3 border-t theme-divider text-center">
          <Link
            href="/notifications"
            onClick={() => setIsOpen(false)}
            className="text-sm text-accent-ink hover:text-accent-ink transition font-medium"
          >
            Voir toutes les notifications
          </Link>
        </div>
      )}
    </>
  )

  return (
    <div className="relative">
      {/* Bell button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg theme-text theme-hover transition"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {countNonLues > 0 && (
          <span className="absolute top-0 right-0 bg-danger text-danger-contrast text-xs font-bold rounded-full w-4.5 h-4.5 flex items-center justify-center" style={{ width: '18px', height: '18px', fontSize: '10px' }}>
            {countNonLues > 9 ? '9+' : countNonLues}
          </span>
        )}
      </button>

      {/* Mobile: BottomSheet | Desktop: popover */}
      {isOpen && (
        <>
          {/* Desktop popover */}
          <div className="hidden md:block">
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <div className="absolute right-0 mt-2 w-96 max-h-[600px] theme-card rounded-lg shadow-xl z-50 overflow-hidden">
              <div className="p-4 border-b theme-divider flex items-center justify-between">
                <h3 className="font-bold theme-text">Notifications</h3>
                <button onClick={() => setIsOpen(false)} className="theme-text-muted hover:theme-text transition">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="max-h-[500px] overflow-y-auto">
                {notifList}
              </div>
            </div>
          </div>

          {/* Mobile BottomSheet */}
          <div className="md:hidden">
            <BottomSheet
              isOpen={isOpen}
              onClose={() => setIsOpen(false)}
              title="Notifications"
            >
              {notifList}
            </BottomSheet>
          </div>
        </>
      )}
    </div>
  )
}
