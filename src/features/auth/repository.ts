import type { Session } from '@supabase/supabase-js'
import { env } from '@/lib/env'
import { toAppError } from '@/lib/errors'
import { supabase } from '@/lib/supabase'

export type Membership = { role: 'member' | 'admin'; status: 'active' | 'suspended' }

export const authRepository = {
  /** Chama de imediato com a sessão atual e depois a cada mudança. */
  onSessionChange(listener: (session: Session | null) => void) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => listener(session))
    return () => data.subscription.unsubscribe()
  },

  signInWithGoogle: async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/`, queryParams: { prompt: 'select_account' } },
    })
    if (error) throw toAppError(error)
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) throw toAppError(error)
  },

  /** Pergunta ao servidor se o Google está configurado, para não levar a uma página de erro. */
  isGoogleEnabled: async (): Promise<boolean> => {
    try {
      const response = await fetch(`${env.supabaseUrl}/auth/v1/settings`, { headers: { apikey: env.supabaseKey } })
      if (!response.ok) throw new Error(`settings ${response.status}`)
      const settings = (await response.json()) as { external?: { google?: boolean } }
      return settings.external?.google === true
    } catch (error) {
      throw toAppError(error)
    }
  },

  /** Nulo quando a conta existe, mas ainda não usou um convite. */
  getMembership: async (userId: string): Promise<Membership | null> => {
    const { data, error } = await supabase.from('members').select('role, status').eq('user_id', userId).maybeSingle()
    if (error) throw toAppError(error)
    return data as Membership | null
  },
}
