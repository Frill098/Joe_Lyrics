import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  /**
   * Étendre User pour que authorize() retourne role et image
   */
  interface User {
    role?: string
    image?: string | null
    /** Adresse email confirmée (vérification d'email) */
    emailConfirmed?: boolean
  }

  /**
   * Redéfinir Session.user avec les champs personnalisés.
   * On surcharge DefaultSession.user (type anonyme optionnel) via cette déclaration.
   */
  interface Session {
    user: {
      id: string
      name: string
      email: string
      role: string
      image: string | null
      emailConfirmed: boolean
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: string
    name?: string
    email?: string
    image?: string | null
    emailConfirmed?: boolean
  }
}
