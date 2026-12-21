'use client'

import { Share2 } from 'lucide-react'
import { useToast } from '@/lib/toast'

interface ShareButtonProps {
  title: string
  text?: string
  className?: string
  label?: string
}

/**
 * Partage natif (mobile) avec repli sur la copie du lien.
 * Une annulation par l'utilisateur n'est pas une erreur.
 */
export default function ShareButton({ title, text, className = 'btn-secondary', label = 'Partager' }: ShareButtonProps) {
  const toast = useToast()

  const handleShare = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url })
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
        toast.error('Le partage a échoué')
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Lien copié dans le presse-papiers')
    } catch {
      toast.error('Impossible de copier le lien')
    }
  }

  return (
    <button type="button" onClick={handleShare} className={className}>
      <Share2 className="w-4 h-4" aria-hidden="true" />
      {label}
    </button>
  )
}
