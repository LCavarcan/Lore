import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AppError } from '@/lib/errors'
import { renderApp } from '@/test/renderApp'
import { extractToken, inviteLink, pendingInvite } from './pendingInvite'
import { invitationsRepository, invitationState, type Invitation } from './repository'
import { redeemSchema } from './schemas'

const invitation: Invitation = {
  id: 'i1', role: 'member', note: 'Bia', max_uses: 2, use_count: 1,
  created_at: '2026-12-29T12:00:00Z', expires_at: '2100-01-05T12:00:00Z', revoked_at: null,
}

describe('token e link', () => {
  it('aceita o link inteiro ou só o código', () => {
    expect(extractToken(` ${inviteLink('abc', 'https://lore.pages.dev')} `)).toBe('abc')
    expect(extractToken(' abc ')).toBe('abc')
  })

  it.each(['ab', '.abc', 'joão', 'a b c', 'x'.repeat(25)])('recusa o nome de usuário %s', (username) => {
    expect(redeemSchema.safeParse({ token: 't', username, displayName: 'X' }).success).toBe(false)
  })

  it('normaliza o nome de usuário', () => {
    expect(redeemSchema.parse({ token: 't', username: ' Bia.Reis ', displayName: ' Bia ' })).toEqual({
      token: 't', username: 'bia.reis', displayName: 'Bia',
    })
  })
})

it('calcula a situação do convite', () => {
  expect(invitationState(invitation)).toBe('ativo')
  expect(invitationState({ ...invitation, use_count: 2 })).toBe('usado')
  expect(invitationState({ ...invitation, expires_at: '2020-01-01T00:00:00Z' })).toBe('vencido')
  expect(invitationState({ ...invitation, revoked_at: '2026-12-29T12:00:00Z' })).toBe('cancelado')
})

describe('boas-vindas', () => {
  const fill = async (user: ReturnType<typeof renderApp>['user']) => {
    await user.type(await screen.findByLabelText('Nome'), 'Bia')
    await user.type(screen.getByLabelText('Nome de usuário'), 'bia')
    await user.click(screen.getByRole('button', { name: 'Entrar no LORE' }))
  }

  it('usa o convite guardado e o descarta depois', async () => {
    pendingInvite.set('abc')
    const redeem = vi.spyOn(invitationsRepository, 'redeem').mockResolvedValue()
    const { user } = renderApp({ membership: null })
    await fill(user)
    await vi.waitFor(() => expect(pendingInvite.get()).toBeNull())
    expect(redeem.mock.calls[0]?.[0]).toEqual({ token: 'abc', username: 'bia', displayName: 'Bia' })
  })

  it('mostra o erro no campo certo e mantém o convite', async () => {
    pendingInvite.set('abc')
    vi.spyOn(invitationsRepository, 'redeem').mockRejectedValue(new AppError('username_taken'))
    const { user } = renderApp({ membership: null })
    await fill(user)
    expect(await screen.findByText('Esse nome de usuário já está em uso.')).toBeVisible()
    expect(screen.getByLabelText('Nome de usuário')).toHaveAttribute('aria-invalid', 'true')
    expect(pendingInvite.get()).toBe('abc')
  })

  it('exige os campos', async () => {
    const { user } = renderApp({ membership: null })
    await user.click(await screen.findByRole('button', { name: 'Entrar no LORE' }))
    expect(await screen.findByText('Cole o link do convite.')).toBeVisible()
    expect(screen.getByText('Diga como quer ser chamado.')).toBeVisible()
  })
})

describe('administração', () => {
  it('cria convite, mostra o link uma vez e cancela', async () => {
    vi.spyOn(invitationsRepository, 'list').mockResolvedValue([invitation])
    const create = vi.spyOn(invitationsRepository, 'create').mockResolvedValue('tok')
    const revoke = vi.spyOn(invitationsRepository, 'revoke').mockResolvedValue()
    const { user } = renderApp({ path: '/convites', membership: { role: 'admin', status: 'active' } })

    await user.type(await screen.findByLabelText('Para quem é'), 'Caio')
    await user.click(screen.getByRole('button', { name: 'Criar convite' }))
    expect(await screen.findByLabelText('Link do convite')).toHaveValue(`${window.location.origin}/convite#tok`)
    expect(create.mock.calls[0]?.[0]).toEqual({ note: 'Caio', maxUses: 1, validDays: 7 })

    await user.click(screen.getByRole('button', { name: 'Cancelar convite: Bia' }))
    await vi.waitFor(() => expect(revoke.mock.calls[0]?.[0]).toBe('i1'))
  })
})
