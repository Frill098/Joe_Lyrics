import { redirect } from 'next/navigation'

export default function FavoritesRedirect() {
  redirect('/bibliotheque?tab=chansons')
}
