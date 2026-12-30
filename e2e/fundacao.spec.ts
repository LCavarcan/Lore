import { criarPerfil, entrarComContaNova, entrarComoAdmin, expect, nomeUnico, sql, test } from './apoio.ts'

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')

test('login avisa quando o Google não está configurado', async ({ page }) => {
  await page.route('**/auth/v1/settings', (route) => route.fulfill({ json: { external: { google: false } } }))
  await page.goto('/')
  await expect(page).toHaveURL('/entrar')
  await expect(page.getByText(/ainda não foi configurado/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Entrar com Google' })).toBeDisabled()
})

test('admin convida, a pessoa entra e o convite se esgota', async ({ page, browser }) => {
  const admin = nomeUnico('admin')
  await entrarComoAdmin(page, admin)

  await page.getByRole('link', { name: 'Convites' }).click()
  await page.getByLabel('Para quem é').fill('Bia')
  await page.getByRole('button', { name: 'Criar convite' }).click()
  const link = await page.getByLabel('Link do convite').inputValue()

  const outra = await browser.newContext()
  const bia = await outra.newPage()
  await bia.goto(link)
  await expect(bia.getByRole('heading', { name: 'Você foi convidado para o LORE' })).toBeVisible()
  await entrarComContaNova(bia)
  await bia.goto('/')
  const username = nomeUnico('bia')
  await criarPerfil(bia, 'Bia', username)
  await expect(bia.getByRole('link', { name: 'Convites' })).toHaveCount(0)
  await bia.goto(`/perfil/${admin}`)
  await expect(bia.getByRole('heading', { name: 'Admin de Teste' })).toBeVisible()
  await outra.close()

  await page.reload()
  await expect(page.getByText(/Usado, 1 de 1 uso/).first()).toBeVisible()

  const terceira = await browser.newContext()
  const caio = await terceira.newPage()
  await caio.goto(link)
  await entrarComContaNova(caio)
  await caio.goto('/')
  await caio.getByLabel('Nome', { exact: true }).fill('Caio')
  await caio.getByLabel('Nome de usuário').fill(nomeUnico('caio'))
  await caio.getByRole('button', { name: 'Entrar no LORE' }).click()
  await expect(caio.getByText('Esse convite já foi usado.')).toBeVisible()
  await caio.goto(`/perfil/${admin}`)
  await expect(caio.getByRole('heading', { name: 'Crie seu perfil' })).toBeVisible()
  await terceira.close()
})

test('edita perfil, foto e tema, e perde o acesso ao ser suspenso', async ({ page }) => {
  const username = nomeUnico('luiza')
  await entrarComoAdmin(page, username)
  await page.getByRole('link', { name: 'Ajustes' }).click()

  await page.getByLabel('Escolher foto').setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: PNG })
  await expect(page.getByRole('button', { name: 'Trocar foto' })).toBeVisible()

  await page.getByLabel('Biografia').fill('<b>Leio</b> de tudo')
  await page.getByLabel('Perfil privado').check()
  await page.getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByText('Perfil salvo.')).toBeVisible()

  await page.getByLabel('Modo escuro').check()
  await page.goto(`/perfil/${username}`)
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro')
  await expect(page.getByText('<b>Leio</b> de tudo')).toBeVisible()
  await expect(page.getByText(/perfil privado/)).toBeVisible()

  sql(`update public.members set status = 'suspended' where user_id = (select user_id from public.profiles where username = '${username}')`)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Seu acesso está suspenso' })).toBeVisible()
  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page.getByRole('button', { name: 'Entrar com Google' })).toBeVisible()
})
