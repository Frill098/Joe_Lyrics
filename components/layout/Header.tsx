'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { data: session, status } = useSession()

  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-50">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo avec drapeau */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-blue-900 rounded-lg flex items-center justify-center text-white font-bold text-xl group-hover:scale-105 transition-transform">
              J
            </div>
            <div>
              <span className="text-2xl font-bold text-blue-900 block">JoeLyrics</span>
              <span className="text-xs text-gray-600 flex items-center gap-1">
                <span className="inline-block w-4 h-3 bg-gradient-to-b from-green-500 via-yellow-400 to-red-500 rounded-sm"></span>
                Au commencement était la Parole
              </span>
            </div>
          </Link>
          
          {/* Navigation desktop */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/artistes" className="flex items-center gap-1 hover:text-blue-900 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Artistes
            </Link>
            <Link href="/chansons" className="flex items-center gap-1 hover:text-blue-900 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
              </svg>
              Chansons
            </Link>
            <Link href="/albums" className="flex items-center gap-1 hover:text-blue-900 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
              </svg>
              Albums
            </Link>
            <Link href="/actualites" className="flex items-center gap-1 hover:text-blue-900 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
              Actualités
            </Link>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {status === 'authenticated' ? (
              <>
                <Link 
                  href={session?.user?.role === 'admin' ? '/admin' : '/dashboard'}
                  className="hidden md:block text-sm hover:text-blue-900 transition font-medium"
                >
                  {session?.user?.role === 'admin' ? 'Admin' : 'Dashboard'}
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="hidden md:block text-sm text-red-600 hover:text-red-700 transition font-medium"
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link 
                  href="/auth/login" 
                  className="hidden md:block text-sm hover:text-blue-900 transition font-medium"
                >
                  Se connecter
                </Link>
                <Link 
                  href="/auth/register" 
                  className="hidden md:block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                >
                  S'inscrire
                </Link>
              </>
            )}
            
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t pt-4">
            <div className="flex flex-col gap-3">
              <Link href="/artistes" className="px-4 py-2 hover:bg-gray-50 rounded-lg transition">
                Artistes
              </Link>
              <Link href="/chansons" className="px-4 py-2 hover:bg-gray-50 rounded-lg transition">
                Chansons
              </Link>
              <Link href="/albums" className="px-4 py-2 hover:bg-gray-50 rounded-lg transition">
                Albums
              </Link>
              <Link href="/actualites" className="px-4 py-2 hover:bg-gray-50 rounded-lg transition">
                Actualités
              </Link>
              <div className="border-t pt-3 mt-2 flex flex-col gap-2">
                {status === 'authenticated' ? (
                  <>
                    <Link 
                      href={session?.user?.role === 'admin' ? '/admin' : '/dashboard'}
                      className="px-4 py-2 hover:bg-gray-50 rounded-lg text-center font-medium transition"
                    >
                      {session?.user?.role === 'admin' ? 'Admin' : 'Dashboard'}
                    </Link>
                    <button
                      onClick={() => signOut({ callbackUrl: '/' })}
                      className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg text-center font-medium transition"
                    >
                      Déconnexion
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/auth/login" className="px-4 py-2 hover:bg-gray-50 rounded-lg text-center font-medium transition">
                      Se connecter
                    </Link>
                    <Link href="/auth/register" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-center font-semibold">
                      S'inscrire
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
