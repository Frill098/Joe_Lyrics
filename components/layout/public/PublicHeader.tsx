'use client'

import Link from 'next/link'
import { useState, useRef, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import GlobalSearch from '@/components/search/GlobalSearch'
import AuthModal from '@/components/auth/AuthModal'
import NotificationBell from '@/components/notifications/NotificationBell'
import HistoriqueModal from '@/components/modals/HistoriqueModal'
import ThemeToggle from '@/components/ui/ThemeToggle'
import {
  Music2, Users, Disc3, Newspaper, Library, Clock,
  LayoutDashboard, Settings, ShieldCheck, LogOut, Menu, X,
  ChevronDown, Home, Calendar
} from 'lucide-react'

export default function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [historiqueModalOpen, setHistoriqueModalOpen] = useState(false)
  const { data: session, status } = useSession()
  const userMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const getInitials = (name: string) =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  const isAdmin = session?.user?.role === 'admin'

  return (
    <header className="theme-header sticky top-0 z-50">
      <nav className="container mx-auto px-3 sm:px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center group-hover:scale-105 transition-transform"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #000080)' }}
            >
              <Music2 size={16} className="text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="text-lg font-bold theme-text">
                Joe<span className="theme-text-accent">Lyrics</span>
              </span>
            </div>
          </Link>

          {/* Search — desktop center */}
          <div className="hidden lg:flex items-center gap-6 flex-1 justify-center max-w-2xl mx-6">
            <GlobalSearch />
          </div>

          {/* Desktop nav links */}
          <div className="hidden lg:flex items-center gap-1">
            <Link href="/artistes" className="flex items-center gap-1.5 px-3 py-2 rounded-full theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 theme-hover transition text-sm whitespace-nowrap">
              <Users size={15} /> Artistes
            </Link>
            <Link href="/chansons" className="flex items-center gap-1.5 px-3 py-2 rounded-full theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 theme-hover transition text-sm whitespace-nowrap">
              <Music2 size={15} /> Chansons
            </Link>
            <Link href="/albums" className="flex items-center gap-1.5 px-3 py-2 rounded-full theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 theme-hover transition text-sm whitespace-nowrap">
              <Disc3 size={15} /> Albums
            </Link>
            <Link href="/actualites" className="flex items-center gap-1.5 px-3 py-2 rounded-full theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 theme-hover transition text-sm whitespace-nowrap">
              <Newspaper size={15} /> Actualités
            </Link>
            {status === 'authenticated' && !isAdmin && (
              <Link href="/bibliotheque" className="flex items-center gap-1.5 px-3 py-2 rounded-full theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 theme-hover transition text-sm whitespace-nowrap">
                <Library size={15} /> Bibliothèque
              </Link>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Theme toggle — always visible in header */}
            <ThemeToggle />

            {/* Notifications */}
            {status === 'authenticated' && <NotificationBell />}

            {/* Dashboard link — desktop */}
            {status === 'authenticated' && (
              <Link
                href="/dashboard"
                className="hidden lg:flex items-center justify-center w-9 h-9 rounded-full theme-hover transition"
                title="Mon tableau de bord"
              >
                <Home size={18} className="theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 transition" />
              </Link>
            )}

            {/* User menu — desktop */}
            {status === 'authenticated' ? (
              <div className="relative hidden lg:block" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 theme-hover rounded-full p-1 pr-3 transition"
                >
                  {session?.user?.image ? (
                    <img src={session.user.image} alt={session?.user?.name || 'User'} className="w-9 h-9 rounded-full object-cover" />
                  ) : (
                    <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {getInitials(session?.user?.name || 'U')}
                    </div>
                  )}
                  <span className="text-sm font-medium theme-text-muted">{session?.user?.name}</span>
                  <ChevronDown size={14} className={`transition-transform theme-text-muted ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 theme-card py-2 z-50">
                    <div className="px-4 py-3 border-b theme-divider">
                      <p className="text-sm font-semibold theme-text">{session?.user?.name}</p>
                      <p className="text-xs theme-text-muted truncate">{session?.user?.email}</p>
                      {isAdmin && (
                        <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded"
                              style={{ background: 'rgba(13,148,136,0.12)', color: 'var(--primary-text)' }}>
                          Administrateur
                        </span>
                      )}
                    </div>

                    {isAdmin ? (
                      <Link href="/admin" className="flex items-center gap-3 px-4 py-2 text-sm theme-text-muted theme-hover transition" onClick={() => setUserMenuOpen(false)}>
                        <ShieldCheck size={16} /> Administration
                      </Link>
                    ) : (
                      <>
                        <Link href="/dashboard" className="flex items-center gap-3 px-4 py-2 text-sm theme-text-muted theme-hover transition" onClick={() => setUserMenuOpen(false)}>
                          <LayoutDashboard size={16} /> Mon Tableau de bord
                        </Link>
                        <Link href="/bibliotheque" className="flex items-center gap-3 px-4 py-2 text-sm theme-text-muted theme-hover transition" onClick={() => setUserMenuOpen(false)}>
                          <Library size={16} /> Ma Bibliothèque
                        </Link>
                        <button
                          onClick={() => { setUserMenuOpen(false); setHistoriqueModalOpen(true) }}
                          className="flex items-center gap-3 px-4 py-2 text-sm theme-text-muted theme-hover transition w-full text-left"
                        >
                          <Clock size={16} /> Historique d'écoute
                        </button>
                      </>
                    )}

                    <Link href="/settings" className="flex items-center gap-3 px-4 py-2 text-sm theme-text-muted theme-hover transition" onClick={() => setUserMenuOpen(false)}>
                      <Settings size={16} /> Paramètres
                    </Link>
                    <div className="border-t theme-divider my-2" />
                    <button
                      onClick={() => { setUserMenuOpen(false); signOut({ callbackUrl: '/' }) }}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition w-full"
                    >
                      <LogOut size={16} /> Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button onClick={() => setAuthModalOpen(true)} className="hidden lg:block text-sm theme-text-muted hover:theme-text transition font-medium">
                  Se connecter
                </button>
                <Link href="/auth/register" className="hidden lg:block text-white px-4 py-2 rounded-full text-sm font-semibold transition"
                      style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                  S'inscrire
                </Link>
              </>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 theme-hover rounded-lg transition theme-text-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile menu — secondary links only (bottom-nav handles Home/Search/Library/Profile) */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pb-4 border-t theme-divider pt-3">
            <div className="flex flex-col gap-1">
              {/* Search */}
              <div className="mb-2">
                <GlobalSearch />
              </div>

              {/* Secondary nav */}
              <Link href="/actualites" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 theme-text-muted theme-hover rounded-lg transition min-h-[44px]">
                <Newspaper size={16} /> Actualités
              </Link>
              <Link href="/evenements" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 theme-text-muted theme-hover rounded-lg transition min-h-[44px]">
                <Calendar size={16} /> Événements
              </Link>

              {status === 'authenticated' && !isAdmin && (
                <button
                  onClick={() => { setMobileMenuOpen(false); setHistoriqueModalOpen(true) }}
                  className="flex items-center gap-2 px-4 py-3 theme-text-muted theme-hover rounded-lg transition text-left w-full min-h-[44px]"
                >
                  <Clock size={16} /> Historique
                </button>
              )}

              <div className="border-t theme-divider pt-3 mt-2 flex flex-col gap-2">
                {status === 'authenticated' ? (
                  <>
                    {isAdmin && (
                      <Link href="/admin" className="px-4 py-2 text-white rounded-lg text-center font-semibold"
                            style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                        Administration
                      </Link>
                    )}
                    <Link href="/settings" className="flex items-center gap-2 px-4 py-3 theme-text-muted theme-hover rounded-lg transition min-h-[44px]">
                      <Settings size={16} /> Paramètres
                    </Link>
                    <button
                      onClick={() => signOut({ callbackUrl: '/' })}
                      className="px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-lg text-center font-medium transition"
                    >
                      Déconnexion
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/auth/login" className="px-4 py-2 theme-text-muted theme-hover rounded-lg text-center font-medium transition">
                      Se connecter
                    </Link>
                    <Link href="/auth/register" className="px-4 py-2 text-white rounded-lg text-center font-semibold"
                          style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                      S'inscrire
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <HistoriqueModal isOpen={historiqueModalOpen} onClose={() => setHistoriqueModalOpen(false)} />
    </header>
  )
}
