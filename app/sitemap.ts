import { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/site-url'
import { prisma } from '@/lib/prisma'

// Régénéré au plus une fois par heure
export const revalidate = 3600

/**
 * Sitemap dynamique : uniquement les pages publiques et indexables.
 * https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl()

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/chansons`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/artistes`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/albums`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/evenements`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/actualites`, changeFrequency: 'daily', priority: 0.7 },
  ]

  try {
    const [artistes, albums, chansons, articles, evenements] = await Promise.all([
      prisma.artiste.findMany({ select: { slug: true } }),
      prisma.album.findMany({ select: { slug: true } }),
      prisma.chanson.findMany({ select: { slug: true } }),
      prisma.article.findMany({ select: { slug: true, date_publication: true } }),
      prisma.evenement.findMany({ select: { id_evenement: true } }),
    ])

    return [
      ...staticPages,
      ...artistes.map(a => ({ url: `${baseUrl}/artistes/${a.slug}`, changeFrequency: 'weekly' as const, priority: 0.8 })),
      ...albums.map(a => ({ url: `${baseUrl}/albums/${a.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
      ...chansons.map(c => ({ url: `${baseUrl}/chansons/${c.slug}`, changeFrequency: 'monthly' as const, priority: 0.8 })),
      ...articles.map(a => ({
        url: `${baseUrl}/actualites/${a.slug}`,
        lastModified: a.date_publication,
        changeFrequency: 'monthly' as const,
        priority: 0.5,
      })),
      ...evenements.map(e => ({ url: `${baseUrl}/evenements/${e.id_evenement}`, changeFrequency: 'weekly' as const, priority: 0.5 })),
    ]
  } catch (error) {
    console.error('Erreur lors de la génération du sitemap:', error)
    return staticPages
  }
}
