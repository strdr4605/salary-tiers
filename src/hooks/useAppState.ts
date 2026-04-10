import { useCallback } from 'react'
import type { AppState, Mode, Settings, Tier } from '../types'
import { useLocalStorage } from './useLocalStorage'

type RawImport = {
  tiers?: unknown
  settings?: unknown
}

const STORAGE_KEY = 'salary-tiers-state'

const defaultSettings: Settings = {
  mode: 'b2b',
  taxRate: 0.07,
  overheadEurMonthly: 200,
  hoursPerMonth: 160,
}

const defaultState: AppState = {
  tiers: [],
  settings: defaultSettings,
}

function loadState(): AppState {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) return defaultState
    const parsed = JSON.parse(stored) as Partial<AppState>
    return {
      tiers: Array.isArray(parsed.tiers) ? parsed.tiers : [],
      settings: { ...defaultSettings, ...parsed.settings },
    }
  } catch {
    return defaultState
  }
}

export function useAppState() {
  const [state, setState] = useLocalStorage<AppState>(STORAGE_KEY, loadState())

  const setMode = useCallback(
    (mode: Mode) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, mode },
      }))
    },
    [setState],
  )

  const setSettings = useCallback(
    (partial: Partial<Settings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }))
    },
    [setState],
  )

  const addTier = useCallback(
    (tier: Tier) => {
      setState((prev) => ({
        ...prev,
        tiers: [...prev.tiers, tier],
      }))
    },
    [setState],
  )

  const updateTier = useCallback(
    (id: string, partial: Partial<Omit<Tier, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        tiers: prev.tiers.map((t) => (t.id === id ? { ...t, ...partial } : t)),
      }))
    },
    [setState],
  )

  const deleteTier = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        tiers: prev.tiers.filter((t) => t.id !== id),
      }))
    },
    [setState],
  )

  const moveTier = useCallback(
    (id: string, direction: 'up' | 'down') => {
      setState((prev) => {
        const index = prev.tiers.findIndex((t) => t.id === id)
        if (index === -1) return prev
        const newIndex = direction === 'up' ? index - 1 : index + 1
        if (newIndex < 0 || newIndex >= prev.tiers.length) return prev
        const tiers = [...prev.tiers]
        ;[tiers[index], tiers[newIndex]] = [tiers[newIndex], tiers[index]]
        return { ...prev, tiers }
      })
    },
    [setState],
  )

  const importState = useCallback(
    (raw: RawImport) => {
      const tiers = Array.isArray(raw.tiers)
        ? raw.tiers.map((t) => {
            if (typeof t !== 'object' || t === null) return null
            const tier = t as Record<string, unknown>
            return {
              id: typeof tier.id === 'string' ? tier.id : '',
              label: typeof tier.label === 'string' ? tier.label : '',
              netEurMonthly: typeof tier.netEurMonthly === 'number' ? tier.netEurMonthly : 0,
            } satisfies Tier
          }).filter((t): t is Tier => t !== null)
        : []

      const settings = raw.settings && typeof raw.settings === 'object'
        ? raw.settings as Partial<Settings>
        : {}

      const validated: AppState = {
        tiers,
        settings: {
          mode: settings.mode === 'b2b' || settings.mode === 'employee' ? settings.mode : 'b2b',
          taxRate: typeof settings.taxRate === 'number' ? settings.taxRate : 0.07,
          overheadEurMonthly: typeof settings.overheadEurMonthly === 'number' ? settings.overheadEurMonthly : 200,
          hoursPerMonth: typeof settings.hoursPerMonth === 'number' ? settings.hoursPerMonth : 160,
        },
      }
      setState(validated)
    },
    [setState],
  )

  const exportState = useCallback(() => {
    return JSON.stringify(state)
  }, [state])

  return {
    state,
    setMode,
    setSettings,
    addTier,
    updateTier,
    deleteTier,
    moveTier,
    importState,
    exportState,
  }
}
