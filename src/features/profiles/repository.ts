import { toAppError } from '@/lib/errors'
import { supabase } from '@/lib/supabase'
import type { ProfileInput } from './schemas'

const COLUMNS = 'user_id, username, display_name, bio, avatar_path, is_private, default_visibility, created_at' as const

export type Profile = {
  userId: string
  username: string
  displayName: string
  bio: string
  avatarPath: string | null
  avatarUrl: string | null
  isPrivate: boolean
  defaultVisibility: ProfileInput['defaultVisibility']
  createdAt: string
}

async function findBy(column: 'user_id' | 'username', value: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select(COLUMNS).eq(column, value).maybeSingle()
  if (error) throw toAppError(error)
  if (!data) return null
  return {
    userId: data.user_id,
    username: data.username,
    displayName: data.display_name,
    bio: data.bio,
    avatarPath: data.avatar_path,
    avatarUrl: data.avatar_path && supabase.storage.from('avatars').getPublicUrl(data.avatar_path).data.publicUrl,
    isPrivate: data.is_private,
    defaultVisibility: data.default_visibility as ProfileInput['defaultVisibility'],
    createdAt: data.created_at,
  }
}

async function setAvatarPath(userId: string, path: string | null) {
  const { error } = await supabase.from('profiles').update({ avatar_path: path }).eq('user_id', userId)
  if (error) throw toAppError(error)
}

export const profilesRepository = {
  findById: (userId: string) => findBy('user_id', userId),
  findByUsername: (username: string) => findBy('username', username.toLowerCase()),

  update: async (userId: string, input: ProfileInput) => {
    const { error } = await supabase
      .from('profiles')
      .update({
        username: input.username,
        display_name: input.displayName,
        bio: input.bio,
        is_private: input.isPrivate,
        default_visibility: input.defaultVisibility,
      })
      .eq('user_id', userId)
    if (error) throw toAppError(error)
  },

  /** Envia a nova foto antes de trocar a referência; só então apaga a antiga. */
  replaceAvatar: async (userId: string, image: Blob | null, previousPath: string | null) => {
    const bucket = supabase.storage.from('avatars')
    let path: string | null = null
    if (image) {
      path = `${userId}/${crypto.randomUUID()}.${image.type === 'image/png' ? 'png' : 'webp'}`
      const { error } = await bucket.upload(path, image, { contentType: image.type, cacheControl: '31536000' })
      if (error) throw toAppError(error)
    }
    await setAvatarPath(userId, path)
    if (previousPath) await bucket.remove([previousPath])
  },
}
