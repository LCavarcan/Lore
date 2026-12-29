import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AppError, toAppError } from '@/lib/errors'
import { profile, renderApp } from '@/test/renderApp'
import { ImageError, toAvatar } from './image'
import { profilesRepository } from './repository'

describe('perfil', () => {
  it('mostra o perfil e só oferece editar o próprio', async () => {
    vi.spyOn(profilesRepository, 'findByUsername').mockResolvedValue({ ...profile, userId: 'u2', username: 'bia', displayName: 'Bia', isPrivate: true })
    renderApp({ path: '/perfil/bia' })
    expect(await screen.findByRole('heading', { name: 'Bia' })).toBeVisible()
    expect(screen.getByText(/no LORE desde dezembro de 2026, perfil privado/)).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Editar perfil' })).not.toBeInTheDocument()
  })

  it('trata perfil inexistente ou bloqueado da mesma forma', async () => {
    vi.spyOn(profilesRepository, 'findByUsername').mockResolvedValue(null)
    renderApp({ path: '/perfil/ninguem' })
    expect(await screen.findByRole('heading', { name: 'Perfil não encontrado' })).toBeVisible()
  })
})

describe('ajustes', () => {
  it('salva perfil e privacidade', async () => {
    const update = vi.spyOn(profilesRepository, 'update').mockResolvedValue()
    const { user } = renderApp({ path: '/ajustes' })
    await user.type(await screen.findByLabelText('Biografia'), 'Leio de tudo')
    await user.click(screen.getByLabelText('Perfil privado'))
    await user.selectOptions(screen.getByLabelText('Quem vê seus novos registros'), 'Só eu')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Perfil salvo.')).toBeVisible()
    expect(update).toHaveBeenCalledWith('u1', {
      username: 'luiza', displayName: 'Luiza', bio: 'Leio de tudo', isPrivate: true, defaultVisibility: 'private',
    })
  })

  it('aponta nome de usuário repetido', async () => {
    vi.spyOn(profilesRepository, 'update').mockRejectedValue(new AppError('username_taken'))
    const { user } = renderApp({ path: '/ajustes' })
    await user.click(await screen.findByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Esse nome de usuário já está em uso.')).toBeVisible()
  })

  it('troca e guarda o tema', async () => {
    const { user } = renderApp({ path: '/ajustes' })
    await user.click(await screen.findByLabelText('Modo escuro'))
    expect(document.documentElement.dataset['tema']).toBe('escuro')
    expect(localStorage.getItem('lore:tema')).toBe('escuro')
  })
})

it('recusa arquivo que não é imagem aceita', async () => {
  await expect(toAvatar(new File(['x'], 'x.svg', { type: 'image/svg+xml' }))).rejects.toBeInstanceOf(ImageError)
})

it.each([
  [{ message: 'invite_expired', code: 'P0001' }, 'invite_expired'],
  [{ message: 'duplicate key', code: '23505' }, 'username_taken'],
  [{ message: 'permission denied', code: '42501' }, 'not_allowed'],
  [new TypeError('Failed to fetch'), 'network'],
  [null, 'unknown'],
])('traduz o erro %o', (error, code) => {
  expect(toAppError(error).code).toBe(code)
})
