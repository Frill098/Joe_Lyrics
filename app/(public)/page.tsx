import { getServerSession } from 'next-auth'
import { AlertTriangle, Music2 } from 'lucide-react'
import { authOptions } from '@/lib/auth'
import { getCachedHomeData, type HomeData } from '@/lib/data/home'
import { getRecentlyPlayed } from '@/lib/data/reprendre'
import type { ChansonListItem } from '@/lib/data/chanson-list'
import { getGreeting } from '@/lib/greeting'
import HomeGreeting from '@/components/home/HomeGreeting'
import ResumeGrid from '@/components/home/ResumeGrid'
import ChantDuJourCard from '@/components/home/ChantDuJourCard'
import SongsRow from '@/components/home/SongsRow'
import MomentsGrid from '@/components/home/MomentsGrid'
import FeaturedArtists from '@/components/home/FeaturedArtists'
import RecentAlbums from '@/components/home/RecentAlbums'

// Page rendue à chaque visite (salutation, « Reprendre » propre à l'utilisateur, aucune lecture en base au build) ;
// les données du catalogue, elles, sont en cache 60 s et vidées à chaque modification admin (UI-05).
export const dynamic = 'force-dynamic'

async function loadHomeData(): Promise<HomeData | null> {
  try {
    return await getCachedHomeData()
  } catch (error) {
    console.error('[accueil] Chargement des données impossible:', error)
    return null
  }
}

/** « Reprendre » : utilisateur connecté seulement ; une erreur masque la section sans casser l'accueil */
async function loadRecentlyPlayed(userId: string | undefined): Promise<ChansonListItem[]> {
  if (!userId) return []
  try {
    return await getRecentlyPlayed(Number(userId))
  } catch (error) {
    console.error('[accueil] Historique « Reprendre » indisponible:', error)
    return []
  }
}

export default async function HomePage() {
  const session = await getServerSession(authOptions)
  const [data, recentlyPlayed] = await Promise.all([loadHomeData(), loadRecentlyPlayed(session?.user?.id)])
  const greeting = getGreeting(new Date(), session?.user?.name)
  const isCatalogEmpty = data !== null && data.totaux.chansons === 0

  return (
    <div className="page-enter pb-6">
      <HomeGreeting greeting={greeting} />

      {data === null && (
        <div role="alert" className="container mx-auto px-4 sm:px-6 my-6">
          <div className="theme-card p-5 flex items-start gap-3">
            <AlertTriangle className="text-warning shrink-0 mt-0.5" size={20} aria-hidden="true" />
            <p className="text-fg-muted text-sm">Le catalogue est momentanément indisponible. Réessayez dans quelques instants.</p>
          </div>
        </div>
      )}

      {isCatalogEmpty && (
        <section className="container mx-auto px-4 sm:px-6 py-12 text-center">
          <Music2 size={40} className="mx-auto mb-3 text-fg-faint" aria-hidden="true" />
          <p className="text-fg-muted">Le catalogue est en cours de constitution. Revenez bientôt !</p>
        </section>
      )}

      <ResumeGrid chansons={recentlyPlayed} />

      {data && (
        <>
          {data.chantDuJour && <ChantDuJourCard chantDuJour={data.chantDuJour} />}
          <SongsRow title="Tendances" chansons={data.tendances} />
          <SongsRow title="Nouveautés" chansons={data.nouveautes} viewAllHref="/chansons" />
          <MomentsGrid moments={data.moments} />
          {data.artistes.length > 0 && <FeaturedArtists artistes={data.artistes} />}
          <RecentAlbums albums={data.albums} />
        </>
      )}
    </div>
  )
}
