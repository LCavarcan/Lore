import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useUserId } from '@/features/auth/hooks'
import { toAvatar } from './image'
import { profilesRepository, type Profile } from './repository'
import type { ProfileInput } from './schemas'

const KEY = 'profile'

export function useMyProfile() {
  const userId = useUserId()
  return useQuery({ queryKey: [KEY, 'id', userId], queryFn: () => profilesRepository.findById(userId) })
}

export const useProfile = (username: string) =>
  useQuery({ queryKey: [KEY, 'username', username.toLowerCase()], queryFn: () => profilesRepository.findByUsername(username) })

export function useUpdateProfile() {
  const userId = useUserId()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ProfileInput) => profilesRepository.update(userId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useReplaceAvatar(profile: Profile) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (file: File | null) =>
      profilesRepository.replaceAvatar(profile.userId, file && (await toAvatar(file)), profile.avatarPath),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  })
}
