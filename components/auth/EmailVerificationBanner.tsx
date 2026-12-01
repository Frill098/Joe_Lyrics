'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { MailWarning, X, Loader2 } from 'lucide-react'
import { apiFetch, getApiError } from '@/lib/api-client'

const DISMISS_KEY = 'joelyrics-email-banner-masque'

/**
 * Rappel de confirmation d'adresse (décision V1 : la connexion n'est pas bloquée).
 * Masquable pour la session du navigateur ; réapparaît à la prochaine visite.
 */
export default function EmailVerificationBanner() {
  const { data: session, status } = useSession()
  const [dismissed, setDismissed] = useState(false)
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === '1')
    } catch {
      // Stockage indisponible (navigation privée stricte) : le bandeau reste affiché
      setDismissed(false)
    }
  }, [])

  if (status !== 'authenticated' || session.user.emailConfirmed || dismissed) return null

  const dismiss = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // Sans stockage, le bandeau est masqué jusqu'au rechargement seulement
      setDismissed(true)
    }
  }

  const resend = async () => {
    if (sending) return
    setSending(true)
    setFeedback(null)
    try {
      const { message } = await apiFetch('/api/auth/resend-verification', { method: 'POST' })
      setFeedback({ tone: 'ok', text: message ?? 'Lien envoyé.' })
    } catch (error) {
      setFeedback({ tone: 'error', text: getApiError(error, 'Envoi impossible pour le moment.') })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="theme-surface border-b theme-divider" role="region" aria-label="Confirmation de l'adresse email">
      <div className="container mx-auto px-4 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <MailWarning size={18} className="theme-text-accent shrink-0" aria-hidden="true" />
        <p className="theme-text flex-1 min-w-[12rem]">
          Confirmez votre adresse <strong>{session.user.email}</strong> avec le lien reçu par email.
        </p>
        <button type="button" onClick={resend} disabled={sending} className="btn-secondary text-sm py-1.5 px-3">
          {sending && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
          Renvoyer le lien
        </button>
        <button type="button" onClick={dismiss} className="p-1.5 rounded-lg theme-hover" aria-label="Masquer ce rappel">
          <X size={16} className="theme-text-muted" aria-hidden="true" />
        </button>
        {feedback && (
          <p role="status" aria-live="polite" className={`w-full text-xs ${feedback.tone === 'ok' ? 'theme-text-accent' : 'text-red-600 dark:text-red-400'}`}>
            {feedback.text}
          </p>
        )}
      </div>
    </div>
  )
}
