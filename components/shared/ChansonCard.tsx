import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'

interface ChansonCardProps {
  chanson: {
    slug: string
    titre: string
    artiste: {
      nom: string
      slug: string
    }
  }
}

export default function ChansonCard({ chanson }: ChansonCardProps) {
  return (
    <Link href={`/chansons/${chanson.slug}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardContent className="py-4">
          <h3 className="font-semibold text-lg mb-1">{chanson.titre}</h3>
          <Link 
            href={`/artistes/${chanson.artiste.slug}`}
            className="text-sm text-gray-600 hover:text-blue-900"
            onClick={(e) => e.stopPropagation()}
          >
            {chanson.artiste.nom}
          </Link>
        </CardContent>
      </Card>
    </Link>
  )
}
