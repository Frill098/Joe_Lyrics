import { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/site-url'

/**
 * Génère le fichier robots.txt pour le SEO
 * https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl()

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api',
          '/auth',
          '/dashboard',
          '/settings',
          '/bibliotheque',
          '/historique',
          '/favorites',
          '/notifications',
          '/playlists',
          '/search',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
