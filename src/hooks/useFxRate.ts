import { useCallback, useEffect, useRef } from 'react'
import { useLocalStorage } from './useLocalStorage'

type FxState = {
  fxEurToUsd: number
  fxLastFetched: number | null
  fxManualOverride: boolean
}

const FALLBACK_RATE = 1.08
const STORAGE_KEY = 'salary-tiers-fx'

export function useFxRate() {
  const [fxState, setFxState] = useLocalStorage<FxState>(STORAGE_KEY, {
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
    } catch {
      // If fetch fails, don't change fxManualOverride - keep previous state
    } finally {
      fetchingRef.current = false
    }
  }, [setFxState])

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

  const refreshRate = useCallback(() => {
    setFxState((prev) => ({
      ...prev,
      fxManualOverride: false,
    }))
    fetchRate()
  }, [setFxState, fetchRate])

  useEffect(() => {
    if (!fxState.fxManualOverride && fxState.fxLastFetched === null) {
      fetchRate()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    fxEurToUsd: fxState.fxEurToUsd,
    fxLastFetched: fxState.fxLastFetched,
    fxManualOverride: fxState.fxManualOverride,
    fetchRate: refreshRate,
    setManualRate,
    clearOverride,
  }
}
