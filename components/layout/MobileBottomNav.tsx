'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Music2, Library, User } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Accueil', icon: Home },
  { href: '/search', label: 'Rechercher', icon: Search },
  { href: '/chansons', label: 'Chansons', icon: Music2 },
  { href: '/bibliotheque', label: 'Bibliothèque', icon: Library },
  { href: '/dashboard', label: 'Profil', icon: User },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <nav aria-label="Navigation principale" className="fixed bottom-0 left-0 right-0 theme-header !border-b-0 border-t theme-divider z-nav lg:hidden pb-safe">
      <ul className="flex items-stretch justify-around h-14">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center h-full transition-colors ${
                  active ? 'theme-text-accent' : 'theme-text-muted'
                }`}
              >
                {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-teal-500" aria-hidden="true" />}
                <Icon size={22} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                <span className="text-[11px] mt-0.5 font-medium leading-tight">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
