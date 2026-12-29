import type { Session } from '@supabase/supabase-js'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { vi } from 'vitest'
import { routes } from '@/app/routes'
import { authRepository, type Membership } from '@/features/auth/repository'
import { SessionProvider } from '@/features/auth/SessionProvider'
import { profilesRepository, type Profile } from '@/features/profiles/repository'

export const profile: Profile = {
  userId: 'u1',
  username: 'luiza',
  displayName: 'Luiza',
  bio: '',
  avatarPath: null,
  avatarUrl: null,
  isPrivate: false,
  defaultVisibility: 'members',
  createdAt: '2026-12-29T12:00:00Z',
}

type Options = { path?: string; signedIn?: boolean; membership?: Membership | null; googleEnabled?: boolean; membershipError?: boolean }

/** Monta as rotas reais e simula só a fronteira com o Supabase. */
export function renderApp({
  path = '/',
  signedIn = true,
  membership = { role: 'member', status: 'active' },
  googleEnabled = true,
  membershipError = false,
}: Options = {}) {
  const session = signedIn ? ({ user: { id: 'u1', email: 'luiza@teste.local' } } as Session) : null
  vi.spyOn(authRepository, 'onSessionChange').mockImplementation((listener) => {
    listener(session)
    return () => undefined
  })
  const getMembership = vi.spyOn(authRepository, 'getMembership')
  if (membershipError) getMembership.mockRejectedValue(new Error('falha'))
  else getMembership.mockResolvedValue(membership)
  vi.spyOn(authRepository, 'isGoogleEnabled').mockResolvedValue(googleEnabled)
  vi.spyOn(profilesRepository, 'findById').mockResolvedValue(profile)

  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <SessionProvider>
        <RouterProvider router={router} />
      </SessionProvider>
    </QueryClientProvider>,
  )
  return { router, user: userEvent.setup() }
}
