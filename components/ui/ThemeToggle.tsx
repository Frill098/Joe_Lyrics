'use client'

import { useTheme } from '@/components/providers/ThemeProvider'
import { Sun, Moon } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function ThemeToggle() {
  const { toggleTheme, isDark } = useTheme()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 600)
    return () => clearTimeout(t)
  }, [])

  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      title={isDark ? 'Mode clair' : 'Mode sombre'}
      className={`
        fixed bottom-24 left-6 z-[9999]
        w-13 h-13 rounded-full
        flex items-center justify-center
        transition-all duration-500
        hover:scale-110 active:scale-95
        group
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
      `}
      style={{
        width: '52px',
        height: '52px',
        /* En mode sombre → bouton doré invitant à la lumière */
        /* En mode clair  → bouton sombre invitant à la nuit  */
        background: isDark
          ? 'linear-gradient(135deg, #F59E0B, #D97706)'
          : 'linear-gradient(135deg, #1E293B, #0F172A)',
        boxShadow: isDark
          ? '0 4px 20px rgba(245,158,11,0.45), 0 2px 8px rgba(0,0,0,0.3)'
          : '0 4px 20px rgba(30,41,59,0.35), 0 2px 8px rgba(0,0,0,0.15)',
      }}
    >
      {/* Icône animée */}
      <div className="relative" style={{ width: '22px', height: '22px' }}>
        <Sun
          size={20}
          className={`absolute inset-0 transition-all duration-300 ${
            isDark
              ? 'opacity-100 rotate-0 scale-100 text-white'
              : 'opacity-0 rotate-90 scale-50 text-white'
          }`}
        />
        <Moon
          size={20}
          className={`absolute inset-0 transition-all duration-300 ${
            !isDark
              ? 'opacity-100 rotate-0 scale-100 text-white'
              : 'opacity-0 -rotate-90 scale-50 text-white'
          }`}
        />
      </div>

      {/* Tooltip */}
      <span
        className="absolute left-14 px-3 py-1.5 rounded-lg text-xs font-semibold
                   whitespace-nowrap pointer-events-none
                   opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{
          background: isDark ? '#1F2937'  : '#1E293B',
          color:      '#FFFFFF',
          border:     isDark ? '1px solid rgba(255,255,255,0.1)' : 'none',
          boxShadow:  '0 2px 8px rgba(0,0,0,0.2)',
        }}
      >
        {isDark ? '☀️ Mode clair' : '🌙 Mode sombre'}
      </span>
    </button>
  )
}
