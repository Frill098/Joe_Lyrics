import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

/**
 * Client Supabase à privilèges (clé service_role) : serveur uniquement.
 * Il contourne les règles RLS : ne jamais l'exposer au navigateur.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (client) return client

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceRoleKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis pour les uploads')
  }

  client = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  return client
}
