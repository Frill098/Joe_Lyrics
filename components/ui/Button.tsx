import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'gold' | 'coral' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none'

  const variants = {
    primary: 'text-white shadow-md hover:shadow-lg hover:opacity-90',
    secondary: 'text-white hover:opacity-90',
    outline: 'border-2 bg-transparent hover:bg-teal-50',
    gold: 'text-white shadow-md hover:shadow-lg hover:opacity-90',
    coral: 'text-white shadow-md hover:shadow-lg hover:opacity-90',
    ghost: 'bg-transparent hover:bg-teal-50',
  }

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: { background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' },
    secondary: { background: 'linear-gradient(135deg, #000080, #001299)' },
    outline: { borderColor: '#40E0D0', color: '#40E0D0' },
    gold: { background: 'linear-gradient(135deg, #FFD700, #FFC000)' },
    coral: { background: 'linear-gradient(135deg, #FF7F50, #FF6040)' },
    ghost: { color: '#40E0D0' },
  }

  const sizes = {
    sm: 'px-4 py-1.5 text-sm',
    md: 'px-6 py-2.5 text-sm',
    lg: 'px-8 py-3 text-base',
  }

  return (
    <button
      style={variantStyles[variant]}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  )
}
