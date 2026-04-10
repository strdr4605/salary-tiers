import { useState, useCallback } from 'react'
import type { GhostRow } from './types'
import { useAppState } from './hooks/useAppState'
import { useFxRate } from './hooks/useFxRate'
import { ModeToggle } from './components/ModeToggle'
import { SettingsPanel } from './components/SettingsPanel'
import { OfferChecker } from './components/OfferChecker'
import { TiersTable } from './components/TiersTable'

function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export default function App() {
  const { state, setMode, setSettings, addTier, updateTier, deleteTier } =
    useAppState()
  const [ghostRow, setGhostRow] = useState<GhostRow | null>(null)

  const handleFxUpdate = useCallback(
    (rate: number) => {
      setSettings({ fxEurToUsd: rate, fxLastFetched: Date.now(), fxManualOverride: false })
    },
    [setSettings],
  )

  const { fxEurToUsd, fxLastFetched, fxManualOverride, fetchRate, setManualRate, clearOverride } =
    useFxRate(handleFxUpdate)

  const handleAddTier = () => {
    addTier({
      id: generateId(),
      label: 'New Tier',
      emoji: '🔵',
      netEurMonthly: 0,
    })
  }

  const handleSettingsUpdate = (partial: Parameters<typeof setSettings>[0]) => {
    setSettings(partial)
  }

  const handleSaveGhost = () => {
    if (!ghostRow) return
    addTier({
      id: generateId(),
      label: ghostRow.label,
      emoji: ghostRow.emoji,
      netEurMonthly: ghostRow.netEurMonthly,
    })
    setGhostRow(null)
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">Salary Tiers</h1>
          <ModeToggle mode={state.settings.mode} onChange={setMode} />
        </header>

        <SettingsPanel
          settings={{ ...state.settings, fxEurToUsd }}
          onUpdate={handleSettingsUpdate}
          fxEurToUsd={fxEurToUsd}
          fxLastFetched={fxLastFetched}
          fxManualOverride={fxManualOverride}
          onRefreshFx={fetchRate}
          onSetManualFx={setManualRate}
          onClearOverride={clearOverride}
        />

        <OfferChecker
          settings={{ ...state.settings, fxEurToUsd }}
          mode={state.settings.mode}
          onGhostRow={setGhostRow}
        />

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-700">Your Tiers</h2>
          <button
            type="button"
            onClick={handleAddTier}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            + Add Tier
          </button>
        </div>

        <TiersTable
          tiers={state.tiers}
          settings={{ ...state.settings, fxEurToUsd }}
          mode={state.settings.mode}
          ghostRow={ghostRow}
          onUpdateTier={updateTier}
          onDeleteTier={deleteTier}
          onSaveGhost={handleSaveGhost}
        />
      </div>
    </div>
  )
}
