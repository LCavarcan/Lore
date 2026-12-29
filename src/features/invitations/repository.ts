import { toAppError } from '@/lib/errors'
import { supabase } from '@/lib/supabase'
import type { CreateInvitationInput, RedeemInput } from './schemas'

const COLUMNS = 'id, role, note, max_uses, use_count, created_at, expires_at, revoked_at' as const

export type Invitation = {
  id: string
  role: string
  note: string
  max_uses: number
  use_count: number
  created_at: string
  expires_at: string
  revoked_at: string | null
}

export type InvitationState = 'ativo' | 'usado' | 'vencido' | 'cancelado'

export function invitationState(invitation: Invitation, now = Date.now()): InvitationState {
  if (invitation.revoked_at) return 'cancelado'
  if (invitation.use_count >= invitation.max_uses) return 'usado'
  return Date.parse(invitation.expires_at) <= now ? 'vencido' : 'ativo'
}

export const invitationsRepository = {
  list: async (): Promise<Invitation[]> => {
    const { data, error } = await supabase.from('invitations').select(COLUMNS).order('created_at', { ascending: false }).limit(100)
    if (error) throw toAppError(error)
    return data
  },

  /** Devolve o token, que só existe nesta resposta. */
  create: async ({ note, maxUses, validDays }: CreateInvitationInput): Promise<string> => {
    const { data, error } = await supabase
      .rpc('create_invitation', { p_note: note, p_max_uses: maxUses, p_valid_days: validDays })
      .single()
    if (error) throw toAppError(error)
    return data.token
  },

  revoke: async (id: string) => {
    const { error } = await supabase.rpc('revoke_invitation', { p_id: id })
    if (error) throw toAppError(error)
  },

  redeem: async ({ token, username, displayName }: RedeemInput) => {
    const { error } = await supabase.rpc('redeem_invitation', {
      p_token: token,
      p_username: username,
      p_display_name: displayName,
    })
    if (error) throw toAppError(error)
  },
}
