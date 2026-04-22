import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  glass?: boolean
}

export function Card({ children, className, glass = false }: CardProps) {
  return (
    <div className={cn(
      'rounded-2xl overflow-hidden transition-all duration-300',
      glass
        ? 'glass-card hover:shadow-lg'
        : 'bg-white shadow-sm hover:shadow-md border',
      className
    )}
    style={!glass ? { borderColor: 'rgba(64,224,208,0.15)' } : {}}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className }: CardProps) {
  return (
    <div className={cn('px-6 py-4 border-b', className)}
         style={{ borderColor: 'rgba(64,224,208,0.12)' }}>
      {children}
    </div>
  )
}

export function CardContent({ children, className }: CardProps) {
  return (
    <div className={cn('px-6 py-4', className)}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className }: CardProps) {
  return (
    <div className={cn('px-6 py-4 border-t', className)}
         style={{ borderColor: 'rgba(64,224,208,0.12)', background: 'rgba(64,224,208,0.03)' }}>
      {children}
    </div>
  )
}
