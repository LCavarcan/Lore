import { useSyncExternalStore } from 'react'

export type Theme = 'claro' | 'escuro'
const KEY = 'lore:tema'
const listeners = new Set<() => void>()

const read = (): Theme => (document.documentElement.dataset['tema'] === 'escuro' ? 'escuro' : 'claro')

export function setTheme(theme: Theme) {
  document.documentElement.dataset['tema'] = theme
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Sem armazenamento, o tema vale só para esta visita.
  }
  listeners.forEach((notify) => notify())
}

export const useTheme = () =>
  useSyncExternalStore((notify) => {
    listeners.add(notify)
    return () => listeners.delete(notify)
  }, read)
