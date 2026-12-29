import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { authRepository } from '@/features/auth/repository'
import { pendingInvite } from '@/features/invitations/pendingInvite'
import { renderApp } from '@/test/renderApp'

describe('acesso', () => {
  it('leva quem não entrou para o login', async () => {
    const { router } = renderApp({ signedIn: false })
    const button = await screen.findByRole('button', { name: 'Entrar com Google' })
    await waitFor(() => expect(button).toBeEnabled())
    expect(router.state.location.pathname).toBe('/entrar')
  })

  it('avisa quando o Google não está configurado, em vez de simular o login', async () => {
    renderApp({ signedIn: false, googleEnabled: false })
    expect(await screen.findByText(/ainda não foi configurado/)).toBeVisible()
    expect(screen.getByRole('button', { name: 'Entrar com Google' })).toBeDisabled()
  })

  it('leva quem não tem convite para as boas-vindas', async () => {
    renderApp({ membership: null })
    expect(await screen.findByRole('heading', { name: 'Crie seu perfil' })).toBeVisible()
  })

  it('barra membro suspenso', async () => {
    renderApp({ membership: { role: 'admin', status: 'suspended' } })
    expect(await screen.findByRole('heading', { name: 'Seu acesso está suspenso' })).toBeVisible()
  })

  it('mostra erro e permite repetir quando a consulta falha', async () => {
    const { user } = renderApp({ membershipError: true })
    expect(await screen.findByRole('alert')).toHaveTextContent('Algo deu errado')
    vi.spyOn(authRepository, 'getMembership').mockResolvedValue({ role: 'member', status: 'active' })
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByRole('heading', { name: /Sua estante de/ })).toBeVisible()
  })

  it('mostra convites só ao admin', async () => {
    const { router } = renderApp({ path: '/convites' })
    expect(await screen.findByRole('heading', { name: /Sua estante de/ })).toBeVisible()
    expect(router.state.location.pathname).toBe('/')
    expect(screen.queryByRole('link', { name: 'Convites' })).not.toBeInTheDocument()
  })

  it('guarda o convite do link e o tira do endereço', async () => {
    const { router } = renderApp({ path: '/convite#abc123', signedIn: false })
    expect(await screen.findByRole('heading', { name: 'Você foi convidado para o LORE' })).toBeVisible()
    expect(pendingInvite.get()).toBe('abc123')
    expect(router.state.location.hash).toBe('')
  })
})
