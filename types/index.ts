// Interface pour les liens sociaux des artistes
export interface LiensSociaux {
  youtube?: string
  facebook?: string
  instagram?: string
  twitter?: string
  spotify?: string
  deezer?: string
  website?: string
}

// Types pour les modèles Prisma
export type Artiste = {
  id_artiste: number
  nom: string
  slug: string
  photo?: string | null
  biographie?: string | null
  liens_sociaux?: LiensSociaux | null
}

export type Album = {
  id_album: number
  id_artiste: number
  titre: string
  slug: string
  annee_sortie: number
  couverture?: string | null
  description?: string | null
  artiste?: Artiste
}

export type Chanson = {
  id_chanson: number
  id_artiste: number
  id_album?: number | null
  titre: string
  slug: string
  youtube_url?: string | null
  lyrics_synchronises?: string | null
  est_single: boolean
  artiste?: Artiste
  album?: Album | null
}

export type Article = {
  id_article: number
  id_utilisateur: number
  titre: string
  slug: string
  contenu: string
  date_publication: Date
}

export type Utilisateur = {
  id_utilisateur: number
  nom: string
  email: string
  role: 'admin' | 'user'
  date_inscription: Date
}

export type Commentaire = {
  id_commentaire: number
  id_utilisateur: number
  id_chanson: number
  contenu: string
  date_commentaire: Date
}

export type Favori = {
  id_favori: number
  id_utilisateur: number
  id_cible: number
  type_cible: 'chanson' | 'artiste' | 'album'
  date_ajout: Date
}

export type Abonnement = {
  id_abonnement: number
  id_utilisateur: number
  id_artiste: number
  date_abonnement: Date
}

export type Ecoute = {
  id_ecoute: number
  id_utilisateur: number
  id_chanson: number
  date_ecoute: Date
}

export type Evenement = {
  id_evenement: number
  titre: string
  description?: string | null
  date_evenement: Date
  lieu: string
  affiche?: string | null
}

// Extension des types NextAuth
import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  interface User {
    id: string
    role: string
  }

  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: string
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: string
  }
}
