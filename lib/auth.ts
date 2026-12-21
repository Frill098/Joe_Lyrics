import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'
import prisma from './prisma'
import { checkRateLimit, getClientIp, retryMessage, RATE_LIMITS } from './rate-limit'

type CredentialsInput = Record<'email' | 'password', string> | undefined
type RequestHeaders = Parameters<typeof getClientIp>[0]

const INVALID_CREDENTIALS = 'Email ou mot de passe incorrect'

/**
 * Vérifie email + mot de passe pour NextAuth.
 * Limitation de débit par IP puis par email (SEC-07) avant toute lecture en base.
 */
export async function authorizeCredentials(credentials: CredentialsInput, headers: RequestHeaders) {
  if (!credentials?.email || !credentials?.password) {
    throw new Error('Email et mot de passe requis')
  }
  const email = credentials.email.trim().toLowerCase()

  for (const [rule, identifier] of [
    [RATE_LIMITS.loginIp, getClientIp(headers)],
    [RATE_LIMITS.loginEmail, email],
  ] as const) {
    const limit = await checkRateLimit(rule, identifier)
    if (!limit.allowed) throw new Error(retryMessage(limit.retryAfterSeconds))
  }

  // Recherche insensible à la casse : « Jean@X.com » == « jean@x.com »
  const user = await prisma.utilisateur.findFirst({
    where: { email: { equals: email, mode: 'insensitive' } }
  })

  if (!user || !user.mot_de_passe || !(await compare(credentials.password, user.mot_de_passe))) {
    throw new Error(INVALID_CREDENTIALS)
  }

  return {
    id: user.id_utilisateur.toString(),
    email: user.email,
    name: user.nom,
    role: user.role,
    image: user.photo_profil,
    emailConfirmed: user.email_verifie_le !== null
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mot de passe', type: 'password' }
      },
      async authorize(credentials, req) {
        return authorizeCredentials(credentials, req?.headers ?? {})
      }
    })
  ],

  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id
        token.role = (user as { role?: string }).role ?? ''
        token.image = (user as { image?: string | null }).image ?? null
        token.emailConfirmed = user.emailConfirmed ?? false
      }

      // Rafraîchir les données depuis la DB quand update() est appelé
      if (trigger === 'update' && token.id) {
        try {
          const updatedUser = await prisma.utilisateur.findUnique({
            where: { id_utilisateur: parseInt(token.id as string) },
            select: {
              id_utilisateur: true,
              nom: true,
              email: true,
              role: true,
              photo_profil: true,
              email_verifie_le: true
            }
          })

          if (updatedUser) {
            token.name = updatedUser.nom
            token.email = updatedUser.email
            token.role = updatedUser.role
            token.image = updatedUser.photo_profil
            token.emailConfirmed = updatedUser.email_verifie_le !== null
          }
        } catch (error) {
          console.error('Error refreshing user data:', error)
        }
      }

      return token
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.name = token.name as string
        session.user.email = token.email as string
        session.user.image = token.image as string | null
        session.user.emailConfirmed = token.emailConfirmed ?? false
      }
      return session
    }
  },

  pages: {
    signIn: '/auth/login',
    signOut: '/',
    error: '/auth/login',
  },

  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60,    // 7 jours
    updateAge: 24 * 60 * 60,      // régénéré chaque jour d'activité — fenêtre glissante
  },

  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
}
