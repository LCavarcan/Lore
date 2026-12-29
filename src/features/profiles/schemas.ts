import { z } from 'zod'

// Espelha as restrições do banco (supabase/migrations). O banco é quem decide.
export const username = z
  .string()
  .trim()
  .toLowerCase()
  .regex(
    /^[a-z0-9][a-z0-9_.]{1,22}[a-z0-9]$/,
    'Use de 3 a 24 letras sem acento, números, ponto ou sublinhado, começando e terminando com letra ou número.',
  )

export const displayName = z.string().trim().min(1, 'Diga como quer ser chamado.').max(50, 'Use até 50 caracteres.')

export const VISIBILITIES = ['members', 'followers', 'private'] as const

export const profileSchema = z.object({
  username,
  displayName,
  bio: z.string().trim().max(280, 'Use até 280 caracteres.'),
  isPrivate: z.boolean(),
  defaultVisibility: z.enum(VISIBILITIES),
})

export type ProfileInput = z.output<typeof profileSchema>
