import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { isCrossOriginMutation } from '@/lib/origin-check'

// Pages réservées aux utilisateurs connectés
const PROTECTED_USER_PATHS = [
  '/dashboard',
  '/settings',
  '/playlists',
  '/historique',
  '/bibliotheque',
  '/notifications',
  '/favorites',
]

// Pages réservées à l'administrateur
const PROTECTED_ADMIN_PATHS = ['/admin']

const AUTH_PATHS = ['/auth/login', '/auth/register']

const matches = (pathname: string, paths: string[]) =>
  paths.some(path => pathname === path || pathname.startsWith(`${path}/`))

/** API : refuse les mutations venant d'un autre site (CSRF, SEC-19) */
function guardApi(request: NextRequest) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  const blocked = isCrossOriginMutation({
    method: request.method,
    origin: request.headers.get('origin'),
    host: request.nextUrl.host,
    allowedOrigins: siteUrl ? [siteUrl] : [],
  })
  if (blocked) {
    return NextResponse.json({ error: 'Origine de la requête non autorisée' }, { status: 403 })
  }
  return NextResponse.next()
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (pathname.startsWith('/api/')) return guardApi(request)

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })

  const isAdminPath = matches(pathname, PROTECTED_ADMIN_PATHS)
  const isUserPath = matches(pathname, PROTECTED_USER_PATHS)

  if ((isAdminPath || isUserPath) && !token) {
    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('callbackUrl', `${pathname}${search}`)
    return NextResponse.redirect(loginUrl)
  }

  // Le rôle est relu en base par chaque route API admin ; ici on évite d'afficher l'admin
  if (isAdminPath && token?.role !== 'admin') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // Utilisateur déjà connecté sur les pages de connexion / inscription
  if (matches(pathname, AUTH_PATHS) && token) {
    const target = token.role === 'admin' ? '/admin' : '/dashboard'
    return NextResponse.redirect(new URL(target, request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/api/:path*',
    '/admin/:path*',
    '/dashboard/:path*',
    '/settings/:path*',
    '/playlists/:path*',
    '/historique/:path*',
    '/bibliotheque/:path*',
    '/notifications/:path*',
    '/favorites/:path*',
    '/auth/login',
    '/auth/register',
  ],
}
