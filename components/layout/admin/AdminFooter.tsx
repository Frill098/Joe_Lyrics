import Link from 'next/link'

export default function AdminFooter() {
  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="hover:text-blue-400 transition text-sm">
              Tableau de bord
            </Link>
            <Link href="/admin/stats" className="hover:text-blue-400 transition text-sm">
              Statistiques
            </Link>
            <Link href="/" className="hover:text-blue-400 transition text-sm">
              Site Public
            </Link>
          </div>
          
          <div className="text-sm text-gray-400">
            <p>© {new Date().getFullYear()} JoeLyrics - Administration</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
