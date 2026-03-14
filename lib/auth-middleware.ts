// Middlewares d'authentification et d'autorisation
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from './auth.config'

/**
 * Vérifier si l'utilisateur est authentifié
 */
export async function requireAuth() {
  const session = await getServerSession(authOptions)
  
  if (!session || !session.user) {
    return {
      authenticated: false,
      user: null,
      error: 'Non authentifié'
    }
  }
  
  return {
    authenticated: true,
    user: session.user,
    error: null
  }
}

/**
 * Vérifier si l'utilisateur est admin
 */
export async function requireAdmin() {
  const auth = await requireAuth()
  
  if (!auth.authenticated) {
    return {
      authorized: false,
      user: null,
      error: 'Non authentifié'
    }
  }
  
  if (auth.user?.role !== 'admin') {
    return {
      authorized: false,
      user: auth.user,
      error: 'Accès refusé - Admin requis'
    }
  }
  
  return {
    authorized: true,
    user: auth.user,
    error: null
  }
}

/**
 * Wrapper pour protéger une route API (authentification requise)
 */
export function withAuth(
  handler: (req: NextRequest, context: any) => Promise<NextResponse>
) {
  return async (req: NextRequest, context: any) => {
    const auth = await requireAuth()
    
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      )
    }
    
    // Ajouter l'utilisateur au contexte
    ;(req as any).user = auth.user
    
    return handler(req, context)
  }
}

/**
 * Wrapper pour protéger une route API (admin requis)
 */
export function withAdmin(
  handler: (req: NextRequest, context: any) => Promise<NextResponse>
) {
  return async (req: NextRequest, context: any) => {
    const auth = await requireAdmin()
    
    if (!auth.authorized) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.error === 'Non authentifié' ? 401 : 403 }
      )
    }
    
    // Ajouter l'utilisateur au contexte
    ;(req as any).user = auth.user
    
    return handler(req, context)
  }
}

/**
 * Vérifier si l'utilisateur peut modifier une ressource
 */
export async function canModifyResource(resourceUserId: number): Promise<boolean> {
  const auth = await requireAuth()
  
  if (!auth.authenticated) {
    return false
  }
  
  // Admin peut tout modifier
  if (auth.user?.role === 'admin') {
    return true
  }
  
  // L'utilisateur peut modifier ses propres ressources
  return auth.user?.id === resourceUserId.toString()
}
