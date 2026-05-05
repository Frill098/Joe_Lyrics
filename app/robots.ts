import { MetadataRoute } from 'next'

/**
 * Génère le fichier robots.txt pour le SEO
 * https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'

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
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
