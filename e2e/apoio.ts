import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { test as base, expect, type Page } from '@playwright/test'

const url = process.env['VITE_SUPABASE_URL'] ?? ''
const key = process.env['VITE_SUPABASE_PUBLISHABLE_KEY'] ?? ''
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) {
  throw new Error('Os testes E2E criam contas e só rodam contra o Supabase local.')
}

/** Falha a jornada se a política de segurança bloquear algo na página principal. */
export const test = base.extend({
  page: async ({ page }, usar) => {
    const bloqueios: string[] = []
    page.on('console', (mensagem) => {
      if (mensagem.text().includes('Content Security Policy')) bloqueios.push(mensagem.text())
    })
    await usar(page)
    expect(bloqueios).toEqual([])
  },
})
export { expect }

export const nomeUnico = (prefixo: string) => `${prefixo}_${randomBytes(4).toString('hex')}`

export const sql = (comando: string) =>
  execFileSync('docker', ['exec', '-i', 'supabase_db_lore', 'psql', '-U', 'postgres', '-qtAX', '-v', 'ON_ERROR_STOP=1'], {
    input: comando,
    encoding: 'utf8',
  }).trim()

export const conviteDeAdmin = () =>
  sql(`select token from private.issue_invitation('admin', 'e2e', 1, now() + interval '1 hour', null)`)

/** O login do Google não pode ser automatizado; cria uma conta local e entrega a sessão ao navegador. */
export async function entrarComContaNova(page: Page) {
  const response = await fetch(`${url}/auth/v1/signup`, {
    method: 'POST',
    headers: { apikey: key, 'content-type': 'application/json' },
    body: JSON.stringify({ email: `${nomeUnico('e2e')}@teste.local`, password: randomBytes(12).toString('hex') }),
  })
  expect(response.ok, await response.clone().text()).toBe(true)
  const session = await response.text()
  await page.evaluate((value) => localStorage.setItem('sb-127-auth-token', value), session)
}

export async function criarPerfil(page: Page, nome: string, username: string) {
  await expect(page.getByRole('heading', { name: 'Crie seu perfil' })).toBeVisible()
  await page.getByLabel('Nome', { exact: true }).fill(nome)
  await page.getByLabel('Nome de usuário').fill(username)
  await page.getByRole('button', { name: 'Entrar no LORE' }).click()
  await expect(page.getByRole('heading', { name: /Sua estante de/ })).toBeVisible()
}

export async function entrarComoAdmin(page: Page, username: string) {
  await page.goto(`/convite#${conviteDeAdmin()}`)
  await expect(page.getByRole('heading', { name: 'Você foi convidado para o LORE' })).toBeVisible()
  await entrarComContaNova(page)
  await page.goto('/')
  await criarPerfil(page, 'Admin de Teste', username)
}
