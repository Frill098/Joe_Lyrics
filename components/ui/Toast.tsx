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
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500',
    info: 'bg-blue-500'
  }

  return (
    <div className="flex items-center gap-3 bg-white rounded-lg shadow-lg p-4 min-w-[300px] max-w-md animate-slide-in">
      <div className={`w-8 h-8 ${colors[toast.type]} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}>
        {icons[toast.type]}
      </div>
      <p className="flex-1 text-gray-800 text-sm">{toast.message}</p>
      <button
        onClick={onClose}
        className="text-gray-400 hover:text-gray-600 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}
