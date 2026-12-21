const DEV_SITE_URL = 'http://localhost:3000'

/**
 * URL publique du site (SEO, sitemap, canonicals, liens dans les emails).
 * Source unique : NEXT_PUBLIC_SITE_URL. En production elle est obligatoire :
 * plus de repli silencieux sur NEXTAUTH_URL ou l'URL Vercel (canonicals faux).
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL
  if (configured) return configured.replace(/\/+$/, '')

  if (process.env.NODE_ENV === 'production') {
    throw new Error('NEXT_PUBLIC_SITE_URL doit être définie en production (voir .env.example)')
  }
  return DEV_SITE_URL
}
