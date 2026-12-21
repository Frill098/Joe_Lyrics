import { buildSecurityHeaders, buildImageRemotePatterns } from './security-headers.mjs'

const isDev = process.env.NODE_ENV !== 'production'

const securityHeaders = buildSecurityHeaders({ isDev })

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: buildImageRemotePatterns({ supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL, isDev }),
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
    return [
      { source: '/:path*', headers: securityHeaders },
      // Le service worker doit être revalidé à chaque fois : sans cela, une version corrigée
      // peut mettre jusqu'à 24 h à remplacer la précédente sur les appareils déjà installés.
      {
        source: '/sw.js',
        headers: [{ key: 'Cache-Control', value: 'no-cache, must-revalidate' }],
      },
    ]
  },
}

export default nextConfig
