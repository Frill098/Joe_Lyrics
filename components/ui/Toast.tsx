'use client'

import { useEffect } from 'react'
import { Toast as ToastType } from '@/lib/toast'

interface ToastProps {
  toast: ToastType
  onClose: () => void
}

export default function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    const duration = toast.duration || 5000
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [toast.duration, onClose])

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  }

  const colors = {
    success: 'text-teal-500 dark:text-teal-400',
    error: 'text-red-500 dark:text-red-400',
    warning: 'text-yellow-500 dark:text-yellow-400',
    info: 'text-blue-500 dark:text-blue-400'
  }

  return (
    <div className="flex items-center gap-3 rounded-xl shadow-xl p-4 min-w-[300px] max-w-md animate-slide-in theme-card">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${colors[toast.type]}`}
           style={{ backgroundColor: 'var(--bg-surface)' }}>
        {icons[toast.type]}
      </div>
      <p className="flex-1 theme-text text-sm font-medium">{toast.message}</p>
      <button
        onClick={onClose}
        className="theme-text-muted hover:theme-text transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}
