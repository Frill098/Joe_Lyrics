/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV !== 'production'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Interdit l'affichage du site dans une iframe (clickjacking)
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]),
]

const nextConfig = {
  images: {
    remotePatterns: [
      ...(isDev ? [{ protocol: 'http', hostname: 'localhost' }] : []),
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: 'i.ytimg.com' },
    ],
  },
  // Polices embarquées dans les PDF de paroles : à inclure dans la fonction serverless
  outputFileTracingIncludes: {
    '/api/lyrics/download/[chansonId]': ['./node_modules/dejavu-fonts-ttf/ttf/DejaVuSans.ttf', './node_modules/dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf'],
  },
  // Bibliothèques d'extraction chargées telles quelles côté serveur (pas de bundling)
  serverExternalPackages: ['unpdf', 'mammoth'],
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

module.exports = nextConfig
