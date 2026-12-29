import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// O preview usa a mesma CSP do Cloudflare (public/_headers), trocando só o endereço do Supabase pelo local.
const csp = /Content-Security-Policy: (.+)/
  .exec(readFileSync(new URL('./public/_headers', import.meta.url), 'utf8'))?.[1]
  ?.trim()
  .replaceAll('https://*.supabase.co', 'http://127.0.0.1:54321')
if (!csp) throw new Error('CSP ausente em public/_headers')

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5173, strictPort: true },
  // Nada embutido como data: no CSS, porque a CSP só aceita arquivos do próprio site.
  build: { assetsInlineLimit: 0 },
  preview: { headers: { 'Content-Security-Policy': csp } },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
    env: {
      VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'chave-de-teste',
    },
  },
})
