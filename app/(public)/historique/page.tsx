import { redirect } from 'next/navigation'

// L'historique d'écoute s'affiche dans le tableau de bord
export default function HistoriqueRedirect() {
  redirect('/dashboard?historique=1')
}
