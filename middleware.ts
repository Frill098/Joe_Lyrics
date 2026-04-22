import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Récupérer le token de session
  const token = await getToken({ 
    req: request, 
    secret: process.env.NEXTAUTH_SECRET 
  })

  // Pages nécessitant une authentification (utilisateur connecté)
  const protectedUserPaths = [
    '/favorites',
    '/playlists',
    '/history',
    '/dashboard',
    '/settings'
  ]

  // Pages nécessitant le rôle admin
  const protectedAdminPaths = ['/admin']

  // Vérifier si la route nécessite une authentification utilisateur
  const isProtectedUserPath = protectedUserPaths.some(path => 
    pathname.startsWith(path)
  )

  // Vérifier si la route nécessite le rôle admin
  const isProtectedAdminPath = protectedAdminPaths.some(path => 
    pathname.startsWith(path)
  )

  // Rediriger vers login si pas de token sur une route protégée
  if ((isProtectedUserPath || isProtectedAdminPath) && !token) {
    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Vérifier le rôle admin pour les routes admin
  if (isProtectedAdminPath && token) {
    if (token.role !== 'admin') {
      // Rediriger vers la page d'accueil si pas admin
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  // Rediriger les utilisateurs connectés qui tentent d'accéder aux pages d'auth
  const authPaths = ['/auth/login', '/auth/register']
  const isAuthPath = authPaths.some(path => pathname.startsWith(path))
  
  if (isAuthPath && token) {
    // Rediriger selon le rôle
    const redirectUrl = token.role === 'admin' ? '/admin' : '/dashboard'
    return NextResponse.redirect(new URL(redirectUrl, request.url))
  }

  return NextResponse.next()
}

// Configuration des routes à protéger
export const config = {
  matcher: [
    '/favorites/:path*',
    '/playlists/:path*',
    '/history/:path*',
    '/dashboard/:path*',
    '/settings/:path*',
    '/admin/:path*',
    '/auth/login',
    '/auth/register'
  ]
}
