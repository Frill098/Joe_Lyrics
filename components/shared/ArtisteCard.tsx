import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'

interface ArtisteCardProps {
  artiste: {
    slug: string
    nom: string
    photo?: string | null
  }
}

export default function ArtisteCard({ artiste }: ArtisteCardProps) {
  return (
    <Link href={`/artistes/${artiste.slug}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <div className="aspect-square bg-gray-200 relative">
          {artiste.photo ? (
            <img
              src={artiste.photo}
              alt={artiste.nom}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <span className="text-4xl">🎤</span>
            </div>
          )}
        </div>
        <CardContent>
          <h3 className="font-semibold text-lg">{artiste.nom}</h3>
        </CardContent>
      </Card>
    </Link>
  )
}
