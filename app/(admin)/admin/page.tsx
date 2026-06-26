'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Users, Disc3, Music2, LayoutDashboard, Calendar, Newspaper, Users2, BarChart2, Volume2, History, Settings } from 'lucide-react'
import ArtistesTab from '@/components/admin/ArtistesTab'
import AlbumsTab from '@/components/admin/AlbumsTab'
import ChansonsTab from '@/components/admin/ChansonsTab'
import UtilisateursTabComponent from '@/components/admin/UtilisateursTab'
import EvenementsTabComponent from '@/components/admin/EvenementsTab'
import ArticlesTabComponent from '@/components/admin/ArticlesTab'
import StatsTabComponent from '@/components/admin/StatsTab'
import HistoriqueTab from '@/components/admin/HistoriqueTab'
import ParametresTab from '@/components/admin/ParametresTab'

type TabType = 'dashboard' | 'artistes' | 'albums' | 'chansons' | 'evenements' | 'articles' | 'utilisateurs' | 'stats' | 'historique' | 'parametres'

interface Stats {
  artistes: number
  albums: number
  chansons: number
  audios: number
}

export default function AdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabType>('dashboard')
  const [stats, setStats] = useState<Stats>({
    artistes: 0,
    albums: 0,
    chansons: 0,
    audios: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    } else if (status === 'authenticated') {
      // Vérifier si l'utilisateur est admin
      if (session?.user?.role !== 'admin') {
        router.push('/dashboard')
        return
      }
      fetchStats()
    }
  }, [status, router, session])

  const fetchStats = async () => {
    try {
      const [artistesRes, albumsRes, chansonsRes] = await Promise.all([
        fetch('/api/artistes'),
        fetch('/api/albums'),
        fetch('/api/chansons?limit=1000')
      ])

      const [artistesData, albumsData, chansonsData] = await Promise.all([
        artistesRes.json(),
        albumsRes.json(),
        chansonsRes.json()
      ])

      // L'API renvoie { chansons, pagination }
      const chansonsList = chansonsData.data?.chansons ?? (Array.isArray(chansonsData.data) ? chansonsData.data : [])
      // Compter les chansons avec youtube_url (audios disponibles)
      const chansonsAvecAudio = chansonsList.filter((c: any) => c.youtube_url)?.length || 0

      setStats({
        artistes: artistesData.data?.length || 0,
        albums: albumsData.data?.length || 0,
        chansons: chansonsData.data?.pagination?.total ?? chansonsList.length,
        audios: chansonsAvecAudio
      })
    } catch (error) {
      console.error('Erreur lors du chargement des stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <p className="theme-text-muted">Chargement...</p>
      </div>
    )
  }

  const menuItems = [
    { id: 'dashboard' as TabType, label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'artistes' as TabType, label: 'Artistes', icon: Users },
    { id: 'albums' as TabType, label: 'Albums', icon: Disc3 },
    { id: 'chansons' as TabType, label: 'Chansons', icon: Music2 },
    { id: 'evenements' as TabType, label: 'Événements', icon: Calendar },
    { id: 'articles' as TabType, label: 'Articles', icon: Newspaper },
    { id: 'utilisateurs' as TabType, label: 'Utilisateurs', icon: Users2 },
    { id: 'stats' as TabType, label: 'Statistiques', icon: BarChart2 },
    { id: 'historique' as TabType, label: 'Historique', icon: History },
    { id: 'parametres' as TabType, label: 'Paramètres', icon: Settings },
  ]

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 theme-card theme-divider border-r fixed left-0 top-[73px] bottom-0 overflow-y-auto hidden lg:block z-30">
          <nav className="p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                    ${activeTab === item.id
                      ? 'text-white'
                      : 'theme-text-muted theme-hover'
                    }
                  `}
                  style={activeTab === item.id ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 lg:ml-64">
          {/* Mobile tabs */}
          <div className="lg:hidden mb-6 overflow-x-auto">
            <div className="flex gap-2 pb-2">
              {menuItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`
                      flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all
                      ${activeTab === item.id
                        ? 'text-white'
                        : 'theme-text-muted theme-card'
                      }
                    `}
                    style={activeTab === item.id ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
                  >
                    <Icon size={18} />
                    <span className="text-sm">{item.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {activeTab === 'dashboard' && <DashboardTab stats={stats} />}
          {activeTab === 'artistes' && <ArtistesTab />}
          {activeTab === 'albums' && <AlbumsTab />}
          {activeTab === 'chansons' && <ChansonsTab />}
          {activeTab === 'evenements' && <EvenementsTab />}
          {activeTab === 'articles' && <ArticlesTab />}
          {activeTab === 'utilisateurs' && <UtilisateursTab />}
          {activeTab === 'stats' && <StatsTabComponent />}
          {activeTab === 'historique' && <HistoriqueTab />}
          {activeTab === 'parametres' && <ParametresTab />}
        </main>
      </div>
    </div>
  )
}

// Dashboard Tab
function DashboardTab({ stats }: { stats: Stats }) {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 theme-text">Tableau de Bord Administratif</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="theme-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                 style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <Users size={24} className="text-blue-500" />
            </div>
            <div>
              <p className="theme-text-muted text-sm">Artistes enregistrés</p>
              <p className="text-3xl font-bold theme-text">{stats.artistes.toLocaleString()}</p>
              <p className="text-xs theme-text-faint">+12 depuis la semaine dernière</p>
            </div>
          </div>
        </div>

        <div className="theme-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                 style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
              <Disc3 size={24} className="text-purple-500" />
            </div>
            <div>
              <p className="theme-text-muted text-sm">Albums publiés</p>
              <p className="text-3xl font-bold theme-text">{stats.albums.toLocaleString()}</p>
              <p className="text-xs theme-text-faint">+15 depuis la semaine dernière</p>
            </div>
          </div>
        </div>

        <div className="theme-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                 style={{ backgroundColor: 'rgba(13, 148, 136, 0.15)', border: '1px solid rgba(13, 148, 136, 0.3)' }}>
              <Music2 size={24} className="theme-text-accent" />
            </div>
            <div>
              <p className="theme-text-muted text-sm">Paroles synchronisées</p>
              <p className="text-3xl font-bold theme-text">{stats.chansons.toLocaleString()}</p>
              <p className="text-xs theme-text-faint">+45 depuis la semaine dernière</p>
            </div>
          </div>
        </div>

        <div className="theme-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                 style={{ backgroundColor: 'rgba(249, 115, 22, 0.15)', border: '1px solid rgba(249, 115, 22, 0.3)' }}>
              <Volume2 size={24} className="text-orange-500" />
            </div>
            <div>
              <p className="theme-text-muted text-sm">Audios téléchargés</p>
              <p className="text-3xl font-bold theme-text">{stats.audios.toLocaleString()}</p>
              <p className="text-xs theme-text-faint">+10 depuis la semaine dernière</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Événements Tab
function EvenementsTab() {
  return <EvenementsTabComponent />
}

// Articles Tab
function ArticlesTab() {
  return <ArticlesTabComponent />
}

// Utilisateurs Tab
function UtilisateursTab() {
  return <UtilisateursTabComponent />
}


