import { buildSecurityHeaders } from './security-headers.mjs'

const isDev = process.env.NODE_ENV !== 'production'

const securityHeaders = buildSecurityHeaders({ isDev })

/** @type {import('next').NextConfig} */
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

export default nextConfig
