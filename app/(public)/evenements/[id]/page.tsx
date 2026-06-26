import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Calendar, MapPin, Users, ArrowLeft, Share2, Download } from 'lucide-react'
import ImageWithFallback from '@/components/shared/ImageWithFallback'

async function getEvenement(id: string) {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/evenements/${id}`, {
      cache: 'no-store'
    })
    
    if (!response.ok) {
      return null
    }
    
    const data = await response.json()
    return data.data
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'événement:', error)
    return null
  }
}

// Génération des métadonnées SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const evenement = await getEvenement(id)

  if (!evenement) {
    return {
      title: 'Événement non trouvé | JoeLyrics',
      description: 'Cet événement n\'existe pas ou a été supprimé.'
    }
  }

  const title = `${evenement.titre} | Événements | JoeLyrics`
  const description = evenement.description
    ? evenement.description.substring(0, 155) + '...'
    : `${evenement.titre} - ${new Date(evenement.date_evenement).toLocaleDateString('fr-FR')} à ${evenement.lieu}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      images: evenement.affiche ? [evenement.affiche] : [],
      siteName: 'JoeLyrics'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: evenement.affiche ? [evenement.affiche] : []
    },
    keywords: [
      evenement.titre,
      'événement',
      'concert',
      'gospel',
      'bénin',
      evenement.lieu,
      ...evenement.artistes.map((a: any) => a.nom),
      'JoeLyrics'
    ]
  }
}

export default async function EvenementDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const evenement = await getEvenement(id)

  if (!evenement) {
    notFound()
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isUpcoming = new Date(evenement.date_evenement) >= new Date()

  // Générer le fichier iCal pour "Ajouter au calendrier"
  const generateICalUrl = () => {
    const event = {
      title: evenement.titre,
      description: evenement.description || '',
      location: evenement.lieu,
      startDate: new Date(evenement.date_evenement),
      endDate: new Date(new Date(evenement.date_evenement).getTime() + 2 * 60 * 60 * 1000) // +2h par défaut
    }

    const formatICalDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    }

    const icalContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//JoeLyrics//Events//FR',
      'BEGIN:VEVENT',
      `UID:${evenement.id_evenement}@joelyrics.com`,
      `DTSTAMP:${formatICalDate(new Date())}`,
      `DTSTART:${formatICalDate(event.startDate)}`,
      `DTEND:${formatICalDate(event.endDate)}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description}`,
      `LOCATION:${event.location}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n')

    return `data:text/calendar;charset=utf-8,${encodeURIComponent(icalContent)}`
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm theme-text-muted mb-8">
          <Link href="/" className="theme-text-accent hover:opacity-80 transition">
            Accueil
          </Link>
          {' → '}
          <Link href="/evenements" className="theme-text-accent hover:opacity-80 transition">
            Événements
          </Link>
          {' → '}
          <span className="theme-text">{evenement.titre}</span>
        </nav>

        <div className="max-w-4xl mx-auto">
          {/* Badge statut */}
          <div className="mb-4">
            <span
              className={`inline-block px-4 py-2 text-sm font-medium rounded-full ${
                isUpcoming
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-600 text-white'
              }`}
            >
              <span className="inline-flex items-center gap-1"><Calendar size={14} />{isUpcoming ? 'Événement à venir' : 'Événement passé'}</span>
            </span>
          </div>

          {/* Titre */}
          <h1 className="text-4xl font-bold theme-text mb-6" style={{ fontFamily: 'Montserrat' }}>
            {evenement.titre}
          </h1>

          {/* Informations principales */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="flex items-start gap-3 theme-card p-4 rounded-lg">
              <Calendar className="w-5 h-5 theme-text-accent flex-shrink-0 mt-1" />
              <div>
                <p className="text-sm theme-text-muted mb-1">Date et heure</p>
                <p className="font-medium theme-text">{formatDate(evenement.date_evenement)}</p>
                <p className="text-sm theme-text-muted">{formatTime(evenement.date_evenement)}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 theme-card p-4 rounded-lg">
              <MapPin className="w-5 h-5 theme-text-accent flex-shrink-0 mt-1" />
              <div>
                <p className="text-sm theme-text-muted mb-1">Lieu</p>
                <p className="font-medium theme-text">{evenement.lieu}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 mb-8">
            {isUpcoming && (
              <a
                href={generateICalUrl()}
                download={`${evenement.titre.replace(/\s+/g, '-')}.ics`}
                className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition font-medium"
              >
                <Download className="w-4 h-4" />
                Ajouter au calendrier
              </a>
            )}
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: evenement.titre,
                    text: `${evenement.titre} - ${formatDate(evenement.date_evenement)}`,
                    url: window.location.href
                  })
                }
              }}
              className="flex items-center gap-2 px-4 py-2 theme-card theme-text rounded-lg hover:shadow-md transition font-medium"
            >
              <Share2 className="w-4 h-4" />
              Partager
            </button>
          </div>

          {/* Affiche */}
          {evenement.affiche && (
            <div className="mb-8 rounded-xl overflow-hidden">
              <ImageWithFallback
                src={evenement.affiche}
                alt={evenement.titre}
                className="w-full h-auto"
              />
            </div>
          )}

          {/* Description */}
          {evenement.description && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold theme-text mb-4" style={{ fontFamily: 'Montserrat' }}>
                À propos
              </h2>
              <div className="prose prose-lg max-w-none">
                {evenement.description.split('\n').map((para: string, i: number) => (
                  para.trim() && (
                    <p key={i} className="theme-text-muted leading-relaxed mb-4">
                      {para}
                    </p>
                  )
                ))}
              </div>
            </div>
          )}

          {/* Artistes participants */}
          {evenement.artistes.length > 0 && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold theme-text mb-4 flex items-center gap-2" style={{ fontFamily: 'Montserrat' }}>
                <Users className="w-6 h-6" />
                Artistes participants
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {evenement.artistes.map((artiste: any) => (
                  <Link
                    key={artiste.id_artiste}
                    href={`/artistes/${artiste.slug}`}
                    className="theme-card p-4 rounded-lg hover:shadow-lg transition text-center group"
                  >
                    <p className="font-medium theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition">
                      {artiste.nom}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Retour */}
          <div className="mt-12 pt-8 theme-divider border-t">
            <Link
              href="/evenements"
              className="inline-flex items-center gap-2 theme-text-accent hover:opacity-80 transition"
            >
              <ArrowLeft size={16} />
              Retour aux événements
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
