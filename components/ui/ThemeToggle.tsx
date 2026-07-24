'use client'

import { useTheme } from '@/components/providers/ThemeProvider'
import { Sun, Moon } from 'lucide-react'

interface ThemeToggleProps {
  /** When true, renders the original fixed floating button (legacy). Default: false (inline icon button for header). */
  floating?: boolean
}

export default function ThemeToggle({ floating = false }: ThemeToggleProps) {
  const { toggleTheme, isDark } = useTheme()

  if (floating) {
    // Legacy floating button — kept for backward compat but NOT used in layout anymore
    return (
      <button
        onClick={toggleTheme}
        aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
        title={isDark ? 'Mode clair' : 'Mode sombre'}
        className="w-13 h-13 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95"
        style={{
          width: '52px',
          height: '52px',
          background: isDark
            ? 'linear-gradient(135deg, #F59E0B, #D97706)'
            : 'linear-gradient(135deg, #1E293B, #0F172A)',
          boxShadow: isDark
            ? '0 4px 20px rgba(245,158,11,0.45), 0 2px 8px rgba(0,0,0,0.3)'
            : '0 4px 20px rgba(30,41,59,0.35), 0 2px 8px rgba(0,0,0,0.15)',
        }}
      >
        <div className="relative" style={{ width: '22px', height: '22px' }}>
          <Sun
            size={20}
            className={`absolute inset-0 transition-all duration-300 ${
              isDark ? 'opacity-100 rotate-0 scale-100 text-white' : 'opacity-0 rotate-90 scale-50 text-white'
            }`}
          />
          <Moon
            size={20}
            className={`absolute inset-0 transition-all duration-300 ${
              !isDark ? 'opacity-100 rotate-0 scale-100 text-white' : 'opacity-0 -rotate-90 scale-50 text-white'
            }`}
          />
        </div>
      </button>
    )
  }

  // Inline header button (default)
  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      title={isDark ? 'Mode clair' : 'Mode sombre'}
      className="p-2 rounded-full theme-hover transition-all hover:scale-105 active:scale-95 theme-text-muted hover:text-[var(--primary-text)] min-h-[36px] min-w-[36px] flex items-center justify-center"
    >
      <div className="relative" style={{ width: '20px', height: '20px' }}>
        <Sun
          size={20}
          className={`absolute inset-0 transition-all duration-300 ${
            isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 rotate-90 scale-50'
          }`}
        />
        <Moon
          size={20}
          className={`absolute inset-0 transition-all duration-300 ${
            !isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
          }`}
        />
      </div>
    </button>
  )
}
