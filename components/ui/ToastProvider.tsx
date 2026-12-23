'use client'

import { useState, useCallback, ReactNode } from 'react'
import { ToastContext, Toast, ToastType } from '@/lib/toast'
import ToastComponent from './Toast'

interface ToastProviderProps {
  children: ReactNode
}

export default function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((type: ToastType, message: string, duration?: number) => {
    const id = Math.random().toString(36).substring(2, 9)
    const newToast: Toast = { id, type, message, duration }
    setToasts(prev => [...prev, newToast])
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }, [])

  const success = useCallback((message: string, duration?: number) => {
    addToast('success', message, duration)
  }, [addToast])

  const error = useCallback((message: string, duration?: number) => {
    addToast('error', message, duration)
  }, [addToast])

  const warning = useCallback((message: string, duration?: number) => {
    addToast('warning', message, duration)
  }, [addToast])

  const info = useCallback((message: string, duration?: number) => {
    addToast('info', message, duration)
  }, [addToast])

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, success, error, warning, info }}>
      {children}
      
      {/*
        Conteneur des toasts.
        A11Y-07 : la région « live » est déclarée ici, avant toute insertion. Un lecteur
        d'écran surveille le conteneur et annonce les toasts ajoutés ensuite ; le rôle porté
        par un élément inséré après coup ne suffit pas toujours.
        « polite » : l'annonce attend une pause, elle n'interrompt pas la lecture en cours.
        « atomic » : le toast est lu en entier, pas seulement la partie qui a changé.
      */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-4 left-4 right-4 sm:left-auto z-toast flex flex-col items-stretch sm:items-end gap-2 pt-safe pointer-events-none"
      >
        {toasts.map(toast => (
          <ToastComponent
            key={toast.id}
            toast={toast}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
