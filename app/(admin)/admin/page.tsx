'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import AdminHeader from '@/components/layout/AdminHeader'
import AdminSidebar from '@/components/layout/AdminSidebar'
import ArtistesTab from '@/components/admin/ArtistesTab'
import AlbumsTab from '@/components/admin/AlbumsTab'
import ChansonsTab from '@/components/admin/ChansonsTab'

type TabType = 'dashboard' | 'artistes' | 'albums' | 'chansons' | 'lyrics' | 'audio'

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
        fetch('/api/chansons')
      ])

      const [artistesData, albumsData, chansonsData] = await Promise.all([
        artistesRes.json(),
        albumsRes.json(),
        chansonsRes.json()
      ])

      setStats({
        artistes: artistesData.data?.length || 0,
        albums: albumsData.data?.length || 0,
        chansons: chansonsData.data?.length || 0,
        audios: 560 // TODO: Récupérer depuis API
      })
    } catch (error) {
      console.error('Erreur lors du chargement des stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Chargement...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader />
      
      <div className="flex">
        <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content */}
        <main className="flex-1 p-8">
          {activeTab === 'dashboard' && <DashboardTab stats={stats} />}
          {activeTab === 'artistes' && <ArtistesTab />}
          {activeTab === 'albums' && <AlbumsTab />}
          {activeTab === 'chansons' && <ChansonsTab />}
          {activeTab === 'lyrics' && <LyricsTab />}
          {activeTab === 'audio' && <AudioTab />}
        </main>
      </div>
    </div>
  )
}

// Dashboard Tab
function DashboardTab({ stats }: { stats: Stats }) {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Tableau de Bord Administratif</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Artistes enregistrés</p>
              <p className="text-3xl font-bold">{stats.artistes.toLocaleString()}</p>
              <p className="text-xs text-gray-500">+12 depuis la semaine dernière</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Albums publiés</p>
              <p className="text-3xl font-bold">{stats.albums.toLocaleString()}</p>
              <p className="text-xs text-gray-500">+15 depuis la semaine dernière</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
              </svg>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Paroles synchronisées</p>
              <p className="text-3xl font-bold">{stats.chansons.toLocaleString()}</p>
              <p className="text-xs text-gray-500">+45 depuis la semaine dernière</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Audios téléchargés</p>
              <p className="text-3xl font-bold">{stats.audios.toLocaleString()}</p>
              <p className="text-xs text-gray-500">+10 depuis la semaine dernière</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Lyrics Tab
function LyricsTab() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Gestion des Paroles</h1>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <p className="text-gray-600">Section paroles à implémenter...</p>
      </div>
    </div>
  )
}

// Audio Tab
function AudioTab() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Gestion des Téléchargements Audio</h1>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <p className="text-gray-600">Section audio à implémenter...</p>
      </div>
    </div>
  )
}
