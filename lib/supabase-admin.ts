import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getEnv } from '@/lib/env'

let client: SupabaseClient | null = null

/**
 * Client Supabase à privilèges (clé service_role) : serveur uniquement.
 * Il contourne les règles RLS : ne jamais l'exposer au navigateur.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (client) return client

  const env = getEnv()
  client = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
  return client
}
