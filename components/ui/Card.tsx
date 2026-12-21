import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends ComponentProps<'div'> {
  /** Carte cliquable : ombre au survol (souris) et léger enfoncement au toucher */
  interactive?: boolean
}

/** Surface du thème (fond, bordure, rayon, ombre : classe .theme-card de app/globals.css) */
function Card({ className, interactive = false, ...props }: CardProps) {
  return (
    <div
      data-slot="card"
      className={cn('theme-card flex flex-col overflow-hidden', interactive && 'pressable', className)}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-header" className={cn('flex flex-col gap-1 px-6 pt-6 pb-4', className)} {...props} />
}

function CardTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-title" className={cn('font-display text-lg font-semibold text-fg', className)} {...props} />
}

function CardDescription({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-description" className={cn('text-sm text-fg-muted', className)} {...props} />
}

function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-content" className={className} {...props} />
}

function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn('flex items-center border-t border-line bg-subtle/50 px-6 py-4', className)}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
