import { useEffect, useState } from 'react'

// UI-only preferences; reviewed data and annotations stay in the main process.
export function usePersistentState<T extends string>(key: string, fallback: T, allowed: readonly T[]) {
  const [value, setValue] = useState<T>(() => { try { const stored = window.localStorage.getItem(key) as T | null; return stored && allowed.includes(stored) ? stored : fallback } catch { return fallback } })
  useEffect(() => { try { window.localStorage.setItem(key, value) } catch { /* storage unavailable — session-only */ } }, [key, value])
  return [value, setValue] as const
}
