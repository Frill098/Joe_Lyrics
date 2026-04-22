import Link from 'next/link'
import { Music2, Heart, Users, Disc3, Newspaper, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer style={{ background: 'linear-gradient(135deg, #000080 0%, #001060 100%)' }}
            className="text-white mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center"
                   style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}>
                <Music2 size={20} className="text-white" />
              </div>
              <span className="text-2xl font-bold" style={{ fontFamily: 'Montserrat' }}>
                Joe<span style={{ color: '#40E0D0' }}>Lyrics</span>
              </span>
            </div>
            <p style={{ color: '#708090' }} className="text-sm leading-relaxed">
              Au commencement était la Parole
            </p>
            <p style={{ color: '#708090' }} className="text-xs mt-2 leading-relaxed">
              Plateforme dédiée aux paroles des chants gospel béninois
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-semibold mb-5 text-sm uppercase tracking-widest"
                style={{ color: '#40E0D0' }}>
              Navigation
            </h4>
            <ul className="space-y-3">
              {[
                { href: '/artistes', label: 'Artistes', icon: Users },
                { href: '/albums', label: 'Albums', icon: Disc3 },
                { href: '/chansons', label: 'Chansons', icon: Music2 },
                { href: '/actualites', label: 'Actualités', icon: Newspaper },
              ].map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link href={href}
                        className="flex items-center gap-2 text-sm transition-colors"
                        style={{ color: '#708090' }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#40E0D0'}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#708090'}>
                    <Icon size={14} />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-5 text-sm uppercase tracking-widest"
                style={{ color: '#40E0D0' }}>
              Contact
            </h4>
            <div className="flex items-start gap-2 text-sm" style={{ color: '#708090' }}>
              <Mail size={14} className="mt-0.5 shrink-0" style={{ color: '#40E0D0' }} />
              <span>contact@joelyrics.bj</span>
            </div>
          </div>
        </div>

        <div className="border-t mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-2 text-xs"
             style={{ borderColor: 'rgba(64,224,208,0.15)', color: '#708090' }}>
          <span>© {new Date().getFullYear()} JoeLyrics. Tous droits réservés.</span>
          <span className="flex items-center gap-1">
            Fait avec <Heart size={11} style={{ color: '#FF7F50' }} className="mx-1" /> pour la louange
          </span>
        </div>
      </div>
    </footer>
  )
}
