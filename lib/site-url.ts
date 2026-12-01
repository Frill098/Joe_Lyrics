/**
 * URL publique du site (SEO, sitemap, liens dans les emails).
 * Ordre : NEXT_PUBLIC_SITE_URL, NEXTAUTH_URL, URL Vercel, puis localhost en développement.
 */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    'http://localhost:3000'
  return raw.replace(/\/$/, '')
}
