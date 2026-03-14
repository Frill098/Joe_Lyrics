// Configuration NextAuth
import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { compare } from 'bcryptjs'
import prisma from './prisma'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  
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

        // Chercher l'utilisateur
        const user = await prisma.utilisateur.findUnique({
          where: { email: credentials.email }
        })

        if (!user || !user.mot_de_passe) {
          throw new Error('Email ou mot de passe incorrect')
        }

        // Vérifier le mot de passe
        const isPasswordValid = await compare(
          credentials.password,
          user.mot_de_passe
        )

        if (!isPasswordValid) {
          throw new Error('Email ou mot de passe incorrect')
        }

        // Retourner l'utilisateur
        return {
          id: user.id_utilisateur.toString(),
          email: user.email,
          name: user.nom,
          role: user.role
        }
      }
    })
  ],

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 jours
  },

  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
      }
      return token
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
      }
      return session
    }
  },

  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
}
