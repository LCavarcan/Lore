import { describe, expect, it } from 'vitest'
import { isSecretKey } from './chavePublica'

const jwt = (role: string) => `cabecalho.${btoa(JSON.stringify({ role })).replace(/=+$/, '')}.assinatura`

describe('isSecretKey', () => {
  it('reconhece as chaves que ignoram a RLS', () => {
    expect(isSecretKey('sb_secret_exemplo')).toBe(true)
    expect(isSecretKey(' sb_secret_exemplo')).toBe(true)
    expect(isSecretKey(jwt('service_role'))).toBe(true)
  })

  it('aceita as chaves públicas', () => {
    expect(isSecretKey('sb_publishable_exemplo')).toBe(false)
    expect(isSecretKey(jwt('anon'))).toBe(false)
    expect(isSecretKey('a.b.c')).toBe(false)
    expect(isSecretKey('')).toBe(false)
  })
})
