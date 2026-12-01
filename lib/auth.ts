import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'
import prisma from './prisma'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mot de passe', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email et mot de passe requis')
        }

        // Recherche insensible à la casse : « Jean@X.com » == « jean@x.com »
        const user = await prisma.utilisateur.findFirst({
          where: { email: { equals: credentials.email.trim(), mode: 'insensitive' } }
        })

        if (!user || !user.mot_de_passe) {
          throw new Error('Email ou mot de passe incorrect')
        }

        const isPasswordValid = await compare(credentials.password, user.mot_de_passe)

        if (!isPasswordValid) {
          throw new Error('Email ou mot de passe incorrect')
        }

        return {
          id: user.id_utilisateur.toString(),
          email: user.email,
          name: user.nom,
          role: user.role,
          image: user.photo_profil
        }
      }
    })
  ],

  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id
        token.role = (user as { role?: string }).role ?? ''
        token.image = (user as { image?: string | null }).image ?? null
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
              photo_profil: true
            }
          })

          if (updatedUser) {
            token.name = updatedUser.nom
            token.email = updatedUser.email
            token.role = updatedUser.role
            token.image = updatedUser.photo_profil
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
