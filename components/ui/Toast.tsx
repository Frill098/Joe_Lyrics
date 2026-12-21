'use client'

import { useEffect } from 'react'
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import { Toast as ToastType } from '@/lib/toast'

interface ToastProps {
  toast: ToastType
  onClose: () => void
}

const iconMap = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
}

const colors = {
  success: 'text-teal-500 dark:text-teal-400',
  error: 'text-red-500 dark:text-red-400',
  warning: 'text-yellow-500 dark:text-yellow-400',
  info: 'text-blue-500 dark:text-blue-400',
}

export default function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    const defaultDuration = toast.type === 'error' ? 4500 : 3000
    const duration = toast.duration ?? defaultDuration
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [toast.duration, toast.type, onClose])

  const Icon = iconMap[toast.type]

  return (
    <div role={toast.type === "error" ? "alert" : "status"} className="pointer-events-auto flex items-center gap-3 rounded-xl shadow-xl p-4 w-full sm:w-auto sm:min-w-[300px] max-w-md animate-slide-in theme-card">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${colors[toast.type]}`}
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        <Icon size={18} />
      </div>
      <p className="flex-1 theme-text text-sm font-medium">{toast.message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fermer la notification"
        className="w-8 h-8 flex items-center justify-center rounded-lg theme-text-muted hover:theme-text transition-colors"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
