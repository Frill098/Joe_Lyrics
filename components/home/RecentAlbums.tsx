import Link from 'next/link'

interface Album {
  id_album: number
  slug: string
  titre: string
  couverture?: string | null
  annee_sortie: number
  artiste: {
    nom: string
    slug: string
  }
}

interface RecentAlbumsProps {
  albums: Album[]
}

export default function RecentAlbums({ albums }: RecentAlbumsProps) {
  if (albums.length === 0) return null

  return (
    <section className="py-16 bg-gradient-to-b from-gray-800 to-gray-900">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-4xl font-bold mb-2 text-white"
                style={{ fontFamily: 'Montserrat' }}>
              Albums récents
            </h2>
            <p className="text-gray-400">Découvrez les dernières sorties gospel</p>
          </div>
          <Link 
            href="/albums" 
            className="font-medium flex items-center gap-2 hover:text-teal-400 transition"
            style={{ color: '#40E0D0' }}
          >
            Voir tous les albums
            <span>→</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
          {albums.map(album => (
            <Link key={album.id_album} href={`/albums/${album.slug}`}>
              <div className="group cursor-pointer">
                <div className="aspect-square bg-gradient-to-br from-teal-500 to-cyan-500 rounded-lg mb-3 overflow-hidden relative shadow-md hover:shadow-xl transition-shadow">
                  {album.couverture ? (
                    <img
                      src={album.couverture}
                      alt={album.titre}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-white text-5xl">💿</span>
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity transform scale-75 group-hover:scale-100"
                         style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}>
                      <span className="text-white text-2xl">▶</span>
                    </div>
                  </div>
                </div>
                
                <h3 className="font-bold text-sm mb-1 truncate text-white group-hover:text-teal-400 transition-colors">
                  {album.titre}
                </h3>
                <Link
                  href={`/artistes/${album.artiste.slug}`}
                  className="text-xs text-gray-400 hover:text-gray-300 hover:underline block truncate"
                  onClick={(e) => e.stopPropagation()}
                >
                  {album.artiste.nom}
                </Link>
                <p className="text-xs text-gray-500 mt-1">{album.annee_sortie}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
