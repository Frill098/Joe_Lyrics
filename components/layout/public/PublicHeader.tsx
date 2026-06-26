'use client'

import Link from 'next/link'
import { useState, useRef, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import GlobalSearch from '@/components/search/GlobalSearch'
import AuthModal from '@/components/auth/AuthModal'
import NotificationBell from '@/components/notifications/NotificationBell'
import HistoriqueModal from '@/components/modals/HistoriqueModal'
import { Music2, Users, Disc3, Newspaper, Library, Clock, LayoutDashboard, Settings, ShieldCheck, LogOut, Menu, X, ChevronDown, Home } from 'lucide-react'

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

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const isAdmin = session?.user?.role === 'admin'

  return (
    <header className="theme-header sticky top-0 z-50">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-full flex items-center justify-center group-hover:scale-105 transition-transform"
                 style={{ background: 'linear-gradient(135deg, #40E0D0, #000080)' }}>
              <Music2 size={18} className="text-white" />
            </div>
            <div>
              <span className="text-xl font-bold theme-text">
                Joe<span className="theme-text-accent">Lyrics</span>
              </span>
              <span className="text-xs theme-text-muted flex items-center gap-1">
                Au commencement était la Parole
              </span>
            </div>
          </Link>
          
          {/* Navigation desktop — recherche visible dès md: */}
          <div className="hidden md:flex items-center gap-6 flex-1 justify-center max-w-3xl mx-8">
            <GlobalSearch />
          </div>

          <div className="hidden md:flex items-center gap-2">
            <Link href="/artistes" className="flex items-center gap-1.5 px-3 py-2 rounded-full theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 theme-hover transition whitespace-nowrap text-sm">
              <Users size={16} />
              Artistes
            </Link>
            <Link href="/chansons" className="flex items-center gap-1.5 px-3 py-2 rounded-full theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 theme-hover transition whitespace-nowrap text-sm">
              <Music2 size={16} />
              Chansons
            </Link>
            <Link href="/albums" className="flex items-center gap-1.5 px-3 py-2 rounded-full theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 theme-hover transition whitespace-nowrap text-sm">
              <Disc3 size={16} />
              Albums
            </Link>
            <Link href="/actualites" className="flex items-center gap-1.5 px-3 py-2 rounded-full theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 theme-hover transition whitespace-nowrap text-sm">
              <Newspaper size={16} />
              Actualités
            </Link>

            {/* Liens supplémentaires pour utilisateurs connectés */}
            {status === 'authenticated' && !isAdmin && (
              <Link href="/bibliotheque" className="flex items-center gap-1.5 px-3 py-2 rounded-full theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 theme-hover transition whitespace-nowrap text-sm">
                <Library size={16} />
                Bibliothèque
              </Link>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {/* Notifications Bell */}
            {status === 'authenticated' && (
              <NotificationBell />
            )}

            {/* Icône Home pour utilisateurs connectés */}
            {status === 'authenticated' && (
              <Link
                href="/dashboard"
                className="hidden md:flex items-center justify-center w-9 h-9 rounded-full theme-hover transition"
                title="Mon tableau de bord"
              >
                <Home size={18} className="theme-text-muted hover:text-teal-600 dark:hover:text-teal-400 transition" />
              </Link>
            )}
            {status === 'authenticated' ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="hidden md:flex items-center gap-2 theme-hover rounded-full p-1 pr-3 transition"
                >
                  {session?.user?.image ? (
                    <img 
                      src={session.user.image} 
                      alt={session?.user?.name || 'User'} 
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {getInitials(session?.user?.name || 'U')}
                    </div>
                  )}
                  <span className="text-sm font-medium theme-text-muted">{session?.user?.name}</span>
                  <ChevronDown 
                    size={16}
                    className={`transition-transform theme-text-muted ${userMenuOpen ? 'rotate-180' : ''}`}
                  />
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
                      <Link
                        href="/admin"
                        className="flex items-center gap-3 px-4 py-2 text-sm theme-text-muted theme-hover transition"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <ShieldCheck size={16} />
                        Administration
                      </Link>
                    ) : (
                      <>
                        <Link
                          href="/dashboard"
                          className="flex items-center gap-3 px-4 py-2 text-sm theme-text-muted theme-hover transition"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <LayoutDashboard size={16} />
                          Mon Tableau de bord
                        </Link>

                        <Link
                          href="/bibliotheque"
                          className="flex items-center gap-3 px-4 py-2 text-sm theme-text-muted theme-hover transition"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Library size={16} />
                          Ma Bibliothèque
                        </Link>

                        <button
                          onClick={() => {
                            setUserMenuOpen(false)
                            setHistoriqueModalOpen(true)
                          }}
                          className="flex items-center gap-3 px-4 py-2 text-sm theme-text-muted theme-hover transition w-full text-left"
                        >
                          <Clock size={16} />
                          Historique d'écoute
                        </button>
                      </>
                    )}

                    <Link
                      href="/settings"
                      className="flex items-center gap-3 px-4 py-2 text-sm theme-text-muted theme-hover transition"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Settings size={16} />
                      Paramètres
                    </Link>

                    <div className="border-t theme-divider my-2"></div>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false)
                        signOut({ callbackUrl: '/' })
                      }}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition w-full"
                    >
                      <LogOut size={16} />
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="hidden md:block text-sm theme-text-muted hover:theme-text transition font-medium"
                >
                  Se connecter
                </button>
                <Link 
                  href="/auth/register" 
                  className="hidden md:block text-white px-4 py-2 rounded-full text-sm font-semibold transition"
                  style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
                >
                  S'inscrire
                </Link>
              </>
            )}
            
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 theme-hover rounded-lg transition theme-text-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t theme-divider pt-4">
            <div className="flex flex-col gap-2">
              {/* Recherche en premier sur mobile */}
              <div className="mb-2">
                <GlobalSearch />
              </div>

              <Link href="/artistes" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 theme-text-muted theme-hover rounded-lg transition min-h-[44px]">
                <Users size={16} /> Artistes
              </Link>
              <Link href="/chansons" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 theme-text-muted theme-hover rounded-lg transition min-h-[44px]">
                <Music2 size={16} /> Chansons
              </Link>
              <Link href="/albums" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 theme-text-muted theme-hover rounded-lg transition min-h-[44px]">
                <Disc3 size={16} /> Albums
              </Link>
              <Link href="/actualites" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 theme-text-muted theme-hover rounded-lg transition min-h-[44px]">
                <Newspaper size={16} /> Actualités
              </Link>
              
              {status === 'authenticated' && !isAdmin && (
                <>
                  <div className="border-t theme-divider pt-3 mt-2"></div>
                  <Link href="/bibliotheque" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 theme-text-muted theme-hover rounded-lg transition min-h-[44px]">
                    <Library size={16} /> Ma Bibliothèque
                  </Link>
                  <button
                    onClick={() => { setMobileMenuOpen(false); setHistoriqueModalOpen(true) }}
                    className="flex items-center gap-2 px-4 py-3 theme-text-muted theme-hover rounded-lg transition text-left w-full min-h-[44px]"
                  >
                    <Clock size={16} /> Historique
                  </button>
                  <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 theme-text-muted theme-hover rounded-lg transition min-h-[44px]">
                    <LayoutDashboard size={16} /> Mon Tableau de bord
                  </Link>
                </>
              )}

              <div className="border-t theme-divider pt-3 mt-2 flex flex-col gap-2">
                {status === 'authenticated' ? (
                  <>
                    {isAdmin && (
                      <Link 
                        href="/admin"
                        className="px-4 py-2 text-white rounded-lg text-center font-semibold"
                        style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
                      >
                        Administration
                      </Link>
                    )}
                    <Link 
                      href="/settings"
                      className="px-4 py-2 theme-text-muted theme-hover rounded-lg text-center font-medium transition"
                    >
                      Paramètres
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

      {/* Auth Modal */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      {/* Historique Modal */}
      <HistoriqueModal isOpen={historiqueModalOpen} onClose={() => setHistoriqueModalOpen(false)} />
    </header>
  )
}
