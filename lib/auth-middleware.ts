// Middlewares d'authentification et d'autorisation des routes API
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession, type Session } from 'next-auth'
import { authOptions } from './auth'
import { prisma } from './prisma'

/** Session garantie non nulle, avec l'id utilisateur converti en nombre */
export interface AuthSession extends Session {
  user: Session['user'] & { id: string; role: 'admin' | 'user' }
  userId: number
}

type RouteContext<P> = { params: Promise<P> }
type AuthedHandler<P> = (
  req: NextRequest,
  context: RouteContext<P>,
  session: AuthSession
) => Promise<NextResponse>

function toAuthSession(session: Session | null): AuthSession | null {
  const id = session?.user?.id
  const userId = id ? Number.parseInt(id, 10) : Number.NaN
  if (!session?.user || Number.isNaN(userId)) return null
  return { ...session, user: session.user as AuthSession['user'], userId }
}

/**
 * Vérifier si l'utilisateur est authentifié
 */
export async function requireAuth() {
  const session = toAuthSession(await getServerSession(authOptions))

  if (!session) {
    return { authenticated: false as const, user: null, session: null, error: 'Non authentifié' }
  }

  return { authenticated: true as const, user: session.user, session, error: null }
}

/**
 * Vérifier si l'utilisateur est admin.
 * Le rôle est relu en base : un admin rétrogradé ou supprimé perd ses droits
 * immédiatement, sans attendre l'expiration de son jeton.
 */
export async function requireAdmin() {
  const auth = await requireAuth()

  if (!auth.authenticated) {
    return { authorized: false as const, user: null, session: null, error: 'Non authentifié' }
  }

  const dbUser = await prisma.utilisateur.findUnique({
    where: { id_utilisateur: auth.session.userId },
    select: { role: true },
  })

  if (dbUser?.role !== 'admin') {
    return { authorized: false as const, user: auth.user, session: null, error: 'Accès refusé - Admin requis' }
  }

  return { authorized: true as const, user: auth.user, session: auth.session, error: null }
}

/**
 * Protège une route API : authentification requise.
 * Le handler reçoit la session vérifiée en 3ᵉ argument.
 */
export function withAuth<P = Record<string, string>>(handler: AuthedHandler<P>) {
  return async (req: NextRequest, context: RouteContext<P>) => {
    const auth = await requireAuth()

    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    return handler(req, context, auth.session)
  }
}

/**
 * Protège une route API : rôle administrateur requis.
 * Le handler reçoit la session vérifiée en 3ᵉ argument.
 */
export function withAdmin<P = Record<string, string>>(handler: AuthedHandler<P>) {
  return async (req: NextRequest, context: RouteContext<P>) => {
    const auth = await requireAdmin()

    if (!auth.authorized) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.error === 'Non authentifié' ? 401 : 403 }
      )
    }

    return handler(req, context, auth.session)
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

  // L'utilisateur peut modifier ses propres ressources
  if (auth.session.userId === resourceUserId) {
    return true
  }

  // Admin peut tout modifier (rôle relu en base)
  const admin = await requireAdmin()
  return admin.authorized
}
