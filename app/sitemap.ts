import { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'

/**
 * Génère le sitemap dynamique pour le SEO
 * https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'

  // Pages statiques
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/artistes`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/albums`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/chansons`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/actualites`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/playlists`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/search`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
  ]

  try {
    // Récupérer tous les artistes
    const artistes = await prisma.artiste.findMany({
      select: {
        slug: true,
      },
    })

    const artistesPages: MetadataRoute.Sitemap = artistes.map((artiste) => ({
      url: `${baseUrl}/artistes/${artiste.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    }))

    // Récupérer tous les albums
    const albums = await prisma.album.findMany({
      select: {
        slug: true,
      },
    })

    const albumsPages: MetadataRoute.Sitemap = albums.map((album) => ({
      url: `${baseUrl}/albums/${album.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    }))

    // Récupérer toutes les chansons
    const chansons = await prisma.chanson.findMany({
      select: {
        slug: true,
      },
    })

    const chansonsPages: MetadataRoute.Sitemap = chansons.map((chanson) => ({
      url: `${baseUrl}/chansons/${chanson.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    }))

    // Récupérer tous les articles
    const articles = await prisma.article.findMany({
      select: {
        slug: true,
        date_publication: true,
      },
      orderBy: {
        date_publication: 'desc',
      },
    })

    const articlesPages: MetadataRoute.Sitemap = articles.map((article) => ({
      url: `${baseUrl}/actualites/${article.slug}`,
      lastModified: article.date_publication,
      changeFrequency: 'monthly',
      priority: 0.5,
    }))

    // Combiner toutes les pages
    return [
      ...staticPages,
      ...artistesPages,
      ...albumsPages,
      ...chansonsPages,
      ...articlesPages,
    ]
  } catch (error) {
    console.error('Erreur lors de la génération du sitemap:', error)
    // En cas d'erreur, retourner au moins les pages statiques
    return staticPages
  }
}
