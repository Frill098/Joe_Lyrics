import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'

interface ArtisteCardProps {
  artiste: {
    slug: string
    nom: string
    bio?: string | null
    photo?: string | null
    genres?: string[]
    estBeninois?: boolean
  }
}

export default function ArtisteCard({ artiste }: ArtisteCardProps) {
  return (
    <Link href={`/artistes/${artiste.slug}`}>
      <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden">
        <div className="aspect-[4/3] bg-gray-200 relative overflow-hidden">
          {artiste.photo ? (
            <img
              src={artiste.photo}
              alt={artiste.nom}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100">
              <span className="text-6xl">🎤</span>
            </div>
          )}
        </div>
        <CardContent className="p-4">
          <h3 className="font-bold text-xl mb-2">{artiste.nom}</h3>
          {artiste.bio && (
            <p className="text-gray-600 text-sm mb-3 line-clamp-3">
              {artiste.bio}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {artiste.genres?.slice(0, 3).map((genre, index) => (
              <span
                key={index}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  index === artiste.genres!.length - 1 && artiste.estBeninois
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {genre}
              </span>
            ))}
            {artiste.estBeninois && (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500 text-white">
                Artiste Béninois
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
