import { z } from 'zod'
import { displayName, username } from '@/features/profiles/schemas'
import { extractToken } from './pendingInvite'

export const redeemSchema = z.object({
  token: z.string().transform(extractToken).pipe(z.string().min(1, 'Cole o link do convite.')),
  username,
  displayName,
})

export const createInvitationSchema = z.object({
  note: z.string().trim().max(80, 'Use até 80 caracteres.'),
  maxUses: z.coerce.number<string>().int().min(1, 'O mínimo é 1.').max(50, 'O máximo é 50.'),
  validDays: z.coerce.number<string>().int().min(1, 'O mínimo é 1 dia.').max(90, 'O máximo é 90 dias.'),
})

export type RedeemInput = z.output<typeof redeemSchema>
export type CreateInvitationInput = z.output<typeof createInvitationSchema>
