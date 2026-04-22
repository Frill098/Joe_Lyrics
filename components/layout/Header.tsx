'use client'
import Link from 'next/link'
import { Music2, Users, Disc3, Newspaper, User, Menu, X, Search as SearchIcon } from 'lucide-react'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import GlobalSearch from '@/components/search/GlobalSearch'
import AuthModal from '@/components/auth/AuthModal'

export default function Header() {
  const { data: session } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const navItems = [
    { href: '/artistes', label: 'Artistes', icon: Users },
    { href: '/albums', label: 'Albums', icon: Disc3 },
    { href: '/chansons', label: 'Chansons', icon: Music2 },
    { href: '/actualites', label: 'Actualités', icon: Newspaper },
  ]

  return (
    <>
      <header className="sticky top-0 z-50 glass-card rounded-none border-x-0 border-t-0 shadow-sm">
        <nav className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Logo avec icône musicale */}
            <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
              <div className="w-9 h-9 rounded-full flex items-center justify-center"
                   style={{ background: 'linear-gradient(135deg, #40E0D0, #000080)' }}>
                <Music2 size={18} className="text-white" />
              </div>
              <span className="text-xl font-bold hidden sm:block" style={{ fontFamily: 'Montserrat', color: '#000080' }}>
                Joe<span style={{ color: '#40E0D0' }}>Lyrics</span>
              </span>
            </Link>

            {/* Search Bar - Desktop */}
            <div className="hidden md:block flex-1 max-w-md">
              <GlobalSearch />
            </div>

            {/* Navigation Desktop */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 hover:bg-teal-50"
                  style={{ color: '#708090' }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.color = '#40E0D0'
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.color = '#708090'
                  }}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {/* Search Icon - Mobile */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-teal-50 transition-colors"
                style={{ color: '#000080' }}
              >
                <SearchIcon size={20} />
              </button>

              {/* Auth Button */}
              {session ? (
                <Link
                  href="/dashboard"
                  className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white transition-all duration-200 hover:opacity-90 hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}
                >
                  <User size={16} />
                  <span className="hidden md:inline">Mon compte</span>
                </Link>
              ) : (
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white transition-all duration-200 hover:opacity-90 hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}
                >
                  <User size={16} />
                  Connexion
                </button>
              )}

              {/* Menu mobile */}
              <button
                className="lg:hidden p-2 rounded-lg"
                style={{ color: '#000080' }}
                onClick={() => setMenuOpen(!menuOpen)}
              >
                {menuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Search Bar - Mobile */}
          {searchOpen && (
            <div className="md:hidden mt-4 pb-2">
              <GlobalSearch />
            </div>
          )}

          {/* Menu mobile */}
          {menuOpen && (
            <div className="lg:hidden mt-4 pb-2 border-t flex flex-col gap-1 pt-4"
                 style={{ borderColor: 'rgba(64,224,208,0.2)' }}>
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors"
                  style={{ color: '#708090' }}
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon size={18} style={{ color: '#40E0D0' }} />
                  {label}
                </Link>
              ))}
              
              {session ? (
                <Link
                  href="/dashboard"
                  className="flex items-center gap-3 px-4 py-3 mt-2 rounded-xl text-white font-medium"
                  style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}
                  onClick={() => setMenuOpen(false)}
                >
                  <User size={18} />
                  Mon compte
                </Link>
              ) : (
                <button
                  onClick={() => {
                    setMenuOpen(false)
                    setAuthModalOpen(true)
                  }}
                  className="flex items-center gap-3 px-4 py-3 mt-2 rounded-xl text-white font-medium"
                  style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}
                >
                  <User size={18} />
                  Connexion
                </button>
              )}
            </div>
          )}
        </nav>
      </header>

      {/* Auth Modal */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  )
}
