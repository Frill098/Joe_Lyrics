import Link from 'next/link'

export default function AdminFooter() {
  return (
    <footer className="bg-surface text-fg-muted border-t border-line mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="hover:text-info transition text-sm">
              Tableau de bord
            </Link>
            <Link href="/admin/stats" className="hover:text-info transition text-sm">
              Statistiques
            </Link>
            <Link href="/" className="hover:text-info transition text-sm">
              Site Public
            </Link>
          </div>
          
          <div className="text-sm text-fg-faint">
            <p>© {new Date().getFullYear()} JoeLyrics - Administration</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
