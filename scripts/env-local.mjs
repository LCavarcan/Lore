// Escreve .env.local com o endereço e a chave pública do Supabase local.
import { execSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'

if (existsSync('.env.local')) {
  console.log('.env.local já existe; nada foi alterado.')
} else {
  const status = JSON.parse(execSync('npx supabase status -o json', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }))
  const key = status.PUBLISHABLE_KEY ?? status.ANON_KEY
  if (!status.API_URL || !key) throw new Error('O Supabase local não respondeu. Rode npm run db:start antes.')
  writeFileSync('.env.local', `VITE_SUPABASE_URL=${status.API_URL}\nVITE_SUPABASE_PUBLISHABLE_KEY=${key}\n`)
  console.log('.env.local criado para o Supabase local.')
}
