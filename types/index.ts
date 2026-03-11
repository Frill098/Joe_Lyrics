// Types pour les modèles Prisma
export type Artiste = {
  id_artiste: number
  nom: string
  slug: string
  photo?: string | null
  biographie?: string | null
  liens_sociaux?: any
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
