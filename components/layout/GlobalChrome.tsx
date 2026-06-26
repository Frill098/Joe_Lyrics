'use client'
import { usePathname } from 'next/navigation'
import ThemeToggle from '@/components/ui/ThemeToggle'
import GlobalMusicBar from '@/components/player/GlobalMusicBar'

export default function GlobalChrome() {
  const pathname = usePathname()
  if (pathname?.startsWith('/auth')) return null
  return (
    <>
      <ThemeToggle />
      <GlobalMusicBar />
    </>
  )
}
