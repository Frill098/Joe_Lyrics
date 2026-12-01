import Link from 'next/link'
import { Mail, Music2 } from 'lucide-react'
import { getPublicSiteSettings } from '@/lib/site-settings'

const SOCIAL_ICONS = {
  facebook: {
    label: 'Facebook',
    path: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  },
  instagram: {
    label: 'Instagram',
    path: 'M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.9 5.9 0 0 0-2.13 1.38A5.9 5.9 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.46 1.38 2.13a5.9 5.9 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.13-1.38 5.9 5.9 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 0 0-1.38-2.13A5.9 5.9 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z',
  },
  youtube: {
    label: 'YouTube',
    path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  },
} as const

const EXPLORE_LINKS = [
  { href: '/chansons', label: 'Chansons' },
  { href: '/artistes', label: 'Artistes' },
  { href: '/albums', label: 'Albums' },
  { href: '/evenements', label: 'Événements' },
  { href: '/actualites', label: 'Actualités' },
]

const ACCOUNT_LINKS = [
  { href: '/bibliotheque', label: 'Ma bibliothèque' },
  { href: '/dashboard', label: 'Mon espace' },
  { href: '/settings', label: 'Paramètres' },
]

export default async function PublicFooter() {
  const { contactEmail, socials } = await getPublicSiteSettings()

  return (
    <footer className="mt-auto theme-surface border-t theme-divider">
      <div className="container mx-auto px-4 py-10 lg:py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <span className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-teal-400 to-teal-700" aria-hidden="true">
                <Music2 size={20} className="text-white" />
              </span>
              <span className="text-xl font-bold theme-text">JoeLyrics</span>
            </Link>
            <p className="theme-text-muted text-sm max-w-xs">
              « Au commencement était la Parole, et la Parole était avec Dieu, et la Parole était Dieu. »
              <span className="block mt-1 theme-text-faint">— Jean 1:1</span>
            </p>
          </div>

          <nav aria-label="Explorer">
            <h2 className="font-semibold mb-3 theme-text text-base">Explorer</h2>
            <ul className="space-y-2 text-sm">
              {EXPLORE_LINKS.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="theme-text-muted hover:theme-text-accent transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Mon compte">
            <h2 className="font-semibold mb-3 theme-text text-base">Mon compte</h2>
            <ul className="space-y-2 text-sm">
              {ACCOUNT_LINKS.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="theme-text-muted hover:theme-text-accent transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {(contactEmail || socials.length > 0) && (
            <div className="col-span-2 lg:col-span-1">
              <h2 className="font-semibold mb-3 theme-text text-base">Nous suivre</h2>
              {contactEmail && (
                <a href={`mailto:${contactEmail}`} className="inline-flex items-center gap-2 text-sm theme-text-muted hover:theme-text-accent mb-4 break-all">
                  <Mail size={16} aria-hidden="true" /> {contactEmail}
                </a>
              )}
              {socials.length > 0 && (
                <ul className="flex gap-2">
                  {socials.map(({ network, url }) => (
                    <li key={network}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`JoeLyrics sur ${SOCIAL_ICONS[network].label}`}
                        className="w-11 h-11 flex items-center justify-center rounded-full theme-card theme-text-muted hover:theme-text-accent transition-colors"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path d={SOCIAL_ICONS[network].path} />
                        </svg>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="border-t theme-divider mt-8 pt-6 text-center theme-text-muted text-sm">
          <p>© {new Date().getFullYear()} JoeLyrics — Plateforme gospel béninoise.</p>
        </div>
      </div>
    </footer>
  )
}
