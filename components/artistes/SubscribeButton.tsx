'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Bell, BellOff } from 'lucide-react'
import { useToast } from '@/lib/toast'
import { apiErrorMessage } from '@/lib/api-client'

interface SubscribeButtonProps {
  artisteId: number
  artisteNom: string
}

export default function SubscribeButton({ artisteId, artisteNom }: SubscribeButtonProps) {
  const { data: session } = useSession()
  const toast = useToast()
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (session?.user) {
      checkSubscription()
    } else {
      setChecking(false)
    }
  }, [session, artisteId])

  const checkSubscription = async () => {
    try {
      const response = await fetch('/api/abonnements')
      if (response.ok) {
        const data = await response.json()
        const subscriptions = data.data || []
        const isSubbed = subscriptions.some((sub: any) => sub.id_artiste === artisteId)
        setIsSubscribed(isSubbed)
      }
    } catch (error) {
      console.error('Erreur lors de la vérification de l\'abonnement:', error)
    } finally {
      setChecking(false)
    }
  }

  const handleSubscribe = async () => {
    if (!session?.user) {
      toast.error('Vous devez être connecté pour vous abonner')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/abonnements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_artiste: artisteId })
      })

      const data = await response.json()

      if (response.ok) {
        setIsSubscribed(true)
        toast.success(`Vous êtes maintenant abonné à ${artisteNom}`)
      } else {
        toast.error(apiErrorMessage(data) || 'Erreur lors de l\'abonnement')
      }
    } catch (error) {
      console.error('Erreur lors de l\'abonnement:', error)
      toast.error('Erreur lors de l\'abonnement')
    } finally {
      setLoading(false)
    }
  }

  const handleUnsubscribe = async () => {
    if (!session?.user) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/abonnements', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_artiste: artisteId })
      })

      const data = await response.json()

      if (response.ok) {
        setIsSubscribed(false)
        toast.success(`Vous n'êtes plus abonné à ${artisteNom}`)
      } else {
        toast.error(apiErrorMessage(data) || 'Erreur lors du désabonnement')
      }
    } catch (error) {
      console.error('Erreur lors du désabonnement:', error)
      toast.error('Erreur lors du désabonnement')
    } finally {
      setLoading(false)
    }
  }

  if (!session?.user) {
    return null
  }

  if (checking) {
    return (
      <button
        disabled
        className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
      >
        Chargement...
      </button>
    )
  }

  if (isSubscribed) {
    return (
      <button
        onClick={handleUnsubscribe}
        disabled={loading}
        className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 theme-text hover:bg-gray-300 dark:hover:bg-gray-600 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <BellOff className="w-4 h-4" />
        <span>{loading ? 'Chargement...' : 'Abonné'}</span>
      </button>
    )
  }

  return (
    <button
      onClick={handleSubscribe}
      disabled={loading}
      className="px-4 py-2 rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <Bell className="w-4 h-4" />
      <span>{loading ? 'Chargement...' : 'S\'abonner'}</span>
    </button>
  )
}
