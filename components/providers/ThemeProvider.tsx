'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { readStoredTheme, readStorageKey, writeStorageKey, type Theme } from '@/lib/safe-storage'

const THEME_STORAGE_KEY = 'joelyrics-theme'

interface ThemeContextType {
  theme: Theme
  toggleTheme: () => void
  isDark: boolean
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {},
  isDark: true,
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark')

  useEffect(() => {
    // BUG-25 : le stockage peut être bloqué (navigation privée) ou contenir une valeur
    // inconnue d'une version précédente ; dans les deux cas on suit la préférence système.
    const saved = readStoredTheme(readStorageKey(THEME_STORAGE_KEY))
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const initial = saved ?? (systemDark ? 'dark' : 'light')
    setTheme(initial)
    applyTheme(initial)
  }, [])

  const applyTheme = (t: Theme) => {
    const html = document.documentElement
    if (t === 'dark') {
      html.classList.add('dark')
    } else {
      html.classList.remove('dark')
    }
  }

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark'
      writeStorageKey(THEME_STORAGE_KEY, next)
      applyTheme(next)
      return next
    })
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
