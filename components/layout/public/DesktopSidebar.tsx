'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Library, ListMusic, Music2, Disc3, Users, Newspaper, Calendar, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

const MAIN_ITEMS: readonly NavItem[] = [
  { href: '/', label: 'Accueil', icon: Home },
  { href: '/search', label: 'Rechercher', icon: Search },
  { href: '/bibliotheque', label: 'Bibliothèque', icon: Library },
  { href: '/playlists', label: 'Playlists', icon: ListMusic },
]

const EXPLORE_ITEMS: readonly NavItem[] = [
  { href: '/chansons', label: 'Chansons', icon: Music2 },
  { href: '/albums', label: 'Albums', icon: Disc3 },
  { href: '/artistes', label: 'Artistes', icon: Users },
  { href: '/actualites', label: 'Actualités', icon: Newspaper },
  { href: '/evenements', label: 'Événements', icon: Calendar },
]

function isActive(pathname: string, href: string): boolean {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

function NavList({ items, pathname }: { items: readonly NavItem[]; pathname: string }) {
  return (
    <ul className="flex flex-col gap-1">
      {items.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href)
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 h-11 px-3 rounded-xl text-[15px] transition-colors',
                active ? 'bg-accent/15 text-accent-ink font-semibold' : 'text-fg-muted font-medium hover:bg-subtle hover:text-fg'
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
              {label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** Barre latérale gauche (PC, ≥ 1024 px) : remplace les liens de l'en-tête et les onglets du bas */
export default function DesktopSidebar() {
  const pathname = usePathname() ?? '/'
  return (
    <aside className="hidden lg:block w-60 shrink-0 border-r border-line">
      <div className="sticky top-16 h-[calc(100dvh-4rem)] overflow-y-auto px-3 py-6 flex flex-col gap-8">
        <nav aria-label="Navigation principale">
          <NavList items={MAIN_ITEMS} pathname={pathname} />
        </nav>
        <nav aria-label="Explorer">
          <p className="px-3 mb-2 text-xs font-bold uppercase tracking-wider text-fg-faint">Explorer</p>
          <NavList items={EXPLORE_ITEMS} pathname={pathname} />
        </nav>
      </div>
    </aside>
  )
}
