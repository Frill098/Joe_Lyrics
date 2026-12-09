'use client'

import { LocateFixed } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FontSizeButtonsProps {
  increase: () => void
  decrease: () => void
  canIncrease: boolean
  canDecrease: boolean
  className?: string
}

/** A− / A+ : taille du texte des paroles */
export function FontSizeButtons({ increase, decrease, canIncrease, canDecrease, className }: FontSizeButtonsProps) {
  const button = 'min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center font-bold text-fg bg-subtle disabled:opacity-40'
  return (
    <div className={cn('flex items-center gap-2', className)} role="group" aria-label="Taille du texte">
      <button type="button" onClick={decrease} disabled={!canDecrease} aria-label="Réduire le texte" className={cn(button, 'text-sm')}>
        A−
      </button>
      <button type="button" onClick={increase} disabled={!canIncrease} aria-label="Agrandir le texte" className={cn(button, 'text-lg')}>
        A+
      </button>
    </div>
  )
}

/** Pastille « Revenir à la ligne en cours », visible quand l'utilisateur a fait défiler lui-même */
export function ResumeFollowButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'z-player inline-flex items-center gap-2 h-11 px-5 rounded-full bg-fg text-page text-sm font-semibold shadow-[var(--shadow-modal)] animate-fade-in',
        className
      )}
    >
      <LocateFixed size={16} aria-hidden="true" />
      Revenir à la ligne en cours
    </button>
  )
}
