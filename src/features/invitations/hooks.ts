import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { membershipKey, useUserId } from '@/features/auth/hooks'
import { pendingInvite } from './pendingInvite'
import { invitationsRepository } from './repository'

const KEY = ['invitations']

export const useInvitations = () => useQuery({ queryKey: KEY, queryFn: invitationsRepository.list })

export function useCreateInvitation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: invitationsRepository.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}

export function useRevokeInvitation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: invitationsRepository.revoke,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}

export function useRedeemInvitation() {
  const queryClient = useQueryClient()
  const userId = useUserId()
  return useMutation({
    mutationFn: invitationsRepository.redeem,
    onSuccess: async () => {
      pendingInvite.clear()
      await queryClient.invalidateQueries({ queryKey: membershipKey(userId) })
    },
  })
}
