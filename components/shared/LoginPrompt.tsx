'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'

interface LoginPromptProps {
  context?: 'chanson' | 'album' | 'artiste' | 'general'
}

export default function LoginPrompt({ context = 'general' }: LoginPromptProps) {
  const { status } = useSession()

  // Ne rien afficher si l'utilisateur est connecté
  if (status === 'authenticated') {
    return null
  }

  const messages = {
    chanson: {
      title: 'Profitez pleinement de cette chanson !',
      features: [
        'Ajoutez-la à vos favoris',
        'Créez des playlists personnalisées',
        'Commentez et partagez votre avis',
        'Accédez à votre historique d\'écoute'
      ]
    },
    album: {
      title: 'Découvrez plus avec un compte !',
      features: [
        'Sauvegardez vos albums préférés',
        'Ajoutez toutes les chansons à une playlist',
        'Suivez vos artistes favoris',
        'Recevez des notifications de nouveautés'
      ]
    },
    artiste: {
      title: 'Suivez cet artiste !',
      features: [
        'Recevez des notifications de nouveaux albums',
        'Ajoutez ses chansons à vos favoris',
        'Créez des playlists avec ses titres',
        'Découvrez des artistes similaires'
      ]
    },
    general: {
      title: 'Créez votre compte gratuitement !',
      features: [
        'Sauvegardez vos chansons favorites',
        'Créez des playlists personnalisées',
        'Commentez et partagez',
        'Suivez vos artistes préférés'
      ]
    }
  }

  const { title, features } = messages[context]

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6 mb-8 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
        </div>
        
        <div className="flex-1">
          <h3 className="font-bold text-blue-900 text-lg mb-3">
            {title}
          </h3>
          
          <ul className="space-y-2 mb-4">
            {features.map((feature, index) => (
              <li key={index} className="flex items-center gap-2 text-sm text-blue-800">
                <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          
          <div className="flex flex-wrap gap-3">
            <Link 
              href="/auth/register"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold transition shadow-sm hover:shadow-md"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              S'inscrire gratuitement
            </Link>
            
            <Link 
              href="/auth/login"
              className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-blue-600 px-5 py-2.5 rounded-lg font-semibold transition border-2 border-blue-600"
            >
              Déjà membre ? Se connecter
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
