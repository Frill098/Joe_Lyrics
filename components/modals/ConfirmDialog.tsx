'use client'

import { ReactNode } from 'react'
import { Trash2, AlertTriangle, Info } from 'lucide-react'

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string | ReactNode
  confirmText?: string
  cancelText?: string
  type?: 'danger' | 'warning' | 'info'
  loading?: boolean
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmer',
  cancelText = 'Annuler',
  type = 'info',
  loading = false
}: ConfirmDialogProps) {
  if (!isOpen) return null

  const colors = {
    danger: 'bg-danger hover:bg-danger/90 text-danger-contrast',
    warning: 'bg-warning hover:bg-warning/90 text-page',
    info: 'bg-accent hover:bg-accent/90 text-accent-contrast'
  }

  const iconMap = {
    danger: <Trash2 size={28} />,
    warning: <AlertTriangle size={28} />,
    info: <Info size={28} />
  }

  return (
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-scrim bg-opacity-50 animate-fade-in">
      <div className="theme-card shadow-2xl max-w-md w-full animate-scale-in">
        {/* Header */}
        <div className="p-6 theme-divider border-b">
          <div className="flex items-center gap-3">
            <div className="text-accent-ink">{iconMap[type]}</div>
            <h2 className="text-xl font-bold theme-text">{title}</h2>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="theme-text">{message}</div>
        </div>

        {/* Footer */}
        <div className="p-6 theme-divider border-t rounded-b-xl flex gap-3 justify-end"
             style={{ backgroundColor: 'var(--bg-surface)' }}>
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 theme-card theme-hover rounded-lg transition-colors disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 rounded-lg transition-colors disabled:opacity-50 ${colors[type]}`}
          >
            {loading ? 'Chargement...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
