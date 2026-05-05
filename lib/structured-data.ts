/**
 * Utilitaires pour générer des données structurées (JSON-LD) pour le SEO
 * https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data
 */

interface Artist {
  nom: string
  slug: string
  photo?: string | null
  biographie?: string | null
}

interface Album {
  titre: string
  slug: string
  annee_sortie: number
  couverture?: string | null
  artiste: {
    nom: string
  }
}

interface Song {
  titre: string
  slug: string
  artiste: {
    nom: string
  }
  album?: {
    titre: string
    annee_sortie: number
  } | null
  youtube_url?: string | null
}

interface Article {
  titre: string
  slug: string
  contenu: string
  date_publication: string
  utilisateur?: {
    nom: string
  }
  image_url?: string | null
}

/**
 * Génère les données structurées pour un artiste
 */
export function generateArtistStructuredData(artiste: Artist, baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name: artiste.nom,
    url: `${baseUrl}/artistes/${artiste.slug}`,
    image: artiste.photo || undefined,
    description: artiste.biographie || `Découvrez ${artiste.nom} sur JoeLyrics`,
    genre: 'Gospel',
  }
}

/**
 * Génère les données structurées pour un album
 */
export function generateAlbumStructuredData(album: Album, baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MusicAlbum',
    name: album.titre,
    url: `${baseUrl}/albums/${album.slug}`,
    image: album.couverture || undefined,
    datePublished: album.annee_sortie.toString(),
    byArtist: {
      '@type': 'MusicGroup',
      name: album.artiste.nom,
    },
    genre: 'Gospel',
  }
}

/**
 * Génère les données structurées pour une chanson
 */
export function generateSongStructuredData(chanson: Song, baseUrl: string) {
  const structuredData: any = {
    '@context': 'https://schema.org',
    '@type': 'MusicRecording',
    name: chanson.titre,
    url: `${baseUrl}/chansons/${chanson.slug}`,
    byArtist: {
      '@type': 'MusicGroup',
      name: chanson.artiste.nom,
    },
    genre: 'Gospel',
  }

  if (chanson.album) {
    structuredData.inAlbum = {
      '@type': 'MusicAlbum',
      name: chanson.album.titre,
      datePublished: chanson.album.annee_sortie.toString(),
    }
  }

  if (chanson.youtube_url) {
    structuredData.audio = {
      '@type': 'AudioObject',
      contentUrl: chanson.youtube_url,
    }
  }

  return structuredData
}

/**
 * Génère les données structurées pour un article
 */
export function generateArticleStructuredData(article: Article, baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.titre,
    url: `${baseUrl}/actualites/${article.slug}`,
    datePublished: article.date_publication,
    author: {
      '@type': 'Person',
      name: article.utilisateur?.nom || 'Rédaction JoeLyrics',
    },
    publisher: {
      '@type': 'Organization',
      name: 'JoeLyrics',
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/logo.png`,
      },
    },
    image: article.image_url || undefined,
    description: article.contenu.substring(0, 155).replace(/<[^>]*>/g, ''),
  }
}

/**
 * Génère les données structurées pour l'organisation (site)
 */
export function generateOrganizationStructuredData(baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'JoeLyrics',
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    description: 'Plateforme de paroles de chants gospel béninois',
    sameAs: [
      // Ajouter les liens réseaux sociaux ici
    ],
  }
}

/**
 * Génère les données structurées pour le site web
 */
export function generateWebSiteStructuredData(baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'JoeLyrics',
    url: baseUrl,
    description: 'Plateforme de paroles de chants gospel béninois',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

/**
 * Génère les breadcrumbs structurés
 */
export function generateBreadcrumbStructuredData(
  items: Array<{ name: string; url: string }>,
  baseUrl: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${baseUrl}${item.url}`,
    })),
  }
}
