import { useCallback, useEffect, useRef } from 'react'
import { useLocalStorage } from './useLocalStorage'

type FxState = {
  fxEurToUsd: number
  fxLastFetched: number | null
  fxManualOverride: boolean
}

const FALLBACK_RATE = 1.08

export function useFxRate(onUpdate?: (rate: number) => void) {
  const [fxState, setFxState] = useLocalStorage<FxState>('salary-tiers-fx', {
    fxEurToUsd: FALLBACK_RATE,
    fxLastFetched: null,
    fxManualOverride: false,
  })

  const fetchingRef = useRef(false)

  const fetchRate = useCallback(async () => {
    if (fetchingRef.current) return
    fetchingRef.current = true
    try {
      const res = await fetch('https://api.frankfurter.app/latest?from=EUR&to=USD')
      if (!res.ok) throw new Error('fetch failed')
      const data = (await res.json()) as { rates: { USD: number } }
      const rate = data.rates.USD
      setFxState({
        fxEurToUsd: rate,
        fxLastFetched: Date.now(),
        fxManualOverride: false,
      })
      onUpdate?.(rate)
    } catch {
      setFxState((prev) => {
        if (prev.fxManualOverride || prev.fxLastFetched === null) {
          return { ...prev, fxManualOverride: true, fxEurToUsd: FALLBACK_RATE }
        }
        return prev
      })
    } finally {
      fetchingRef.current = false
    }
  }, [setFxState, onUpdate])

  const setManualRate = useCallback(
    (rate: number) => {
      setFxState((prev) => ({
        ...prev,
        fxEurToUsd: rate,
        fxManualOverride: true,
      }))
    },
    [setFxState],
  )

  const clearOverride = useCallback(() => {
    setFxState((prev) => ({
      ...prev,
      fxManualOverride: false,
    }))
    fetchRate()
  }, [setFxState, fetchRate])

  const mountedRef = useRef(false)
  useEffect(() => {
    if (mountedRef.current) return
    mountedRef.current = true
    if (!fxState.fxManualOverride && fxState.fxLastFetched === null) {
      fetchRate()
    }
  }, [fxState.fxManualOverride, fxState.fxLastFetched, fetchRate])

  return {
    fxEurToUsd: fxState.fxEurToUsd,
    fxLastFetched: fxState.fxLastFetched,
    fxManualOverride: fxState.fxManualOverride,
    fetchRate,
    setManualRate,
    clearOverride,
  }
}
