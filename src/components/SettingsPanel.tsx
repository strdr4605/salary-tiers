import { useState } from 'react'
import type { Settings } from '../types'

type RawImport = {
  tiers?: unknown
  settings?: unknown
}

type Props = {
  settings: Settings
  onUpdate: (partial: Partial<Settings>) => void
  fxEurToUsd: number
  fxLastFetched: number | null
  fxManualOverride: boolean
  onRefreshFx: () => void
  onSetManualFx: (rate: number) => void
  onClearOverride: () => void
  onExport: () => string
  onImport: (state: RawImport) => void
}

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000)
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function SettingsPanel({
  settings,
  onUpdate,
  fxEurToUsd,
  fxLastFetched,
  fxManualOverride,
  onRefreshFx,
  onSetManualFx,
  onClearOverride,
  onExport,
  onImport,
}: Props) {
  const [open, setOpen] = useState(false)
  const [fxInput, setFxInput] = useState(fxEurToUsd.toString())
  const [importError, setImportError] = useState<string | null>(null)

  const handleExport = () => {
    const data = onExport()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'salary-tiers-data.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportClick = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target?.result as string) as RawImport
          if (!parsed.tiers || !parsed.settings) {
            throw new Error('Invalid format')
          }
          onImport(parsed)
          setImportError(null)
        } catch {
          setImportError('Invalid file format')
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-gray-700"
      >
        <span>Settings</span>
        <span>{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="border-t border-gray-200 px-4 pb-4 pt-3 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {settings.mode === 'b2b' && (
              <div>
                <label className="block text-xs text-gray-500">Tax Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={(settings.taxRate * 100).toFixed(1)}
                  onChange={(e) =>
                    onUpdate({ taxRate: parseFloat(e.target.value) / 100 })
                  }
                  className="mt-1 block w-full rounded-md border border-gray-300 px-2 py-1 text-sm"
                />
              </div>
            )}

            {settings.mode === 'b2b' && (
              <div>
                <label className="block text-xs text-gray-500">Overhead EUR/mo</label>
                <input
                  type="number"
                  min="0"
                  value={settings.overheadEurMonthly}
                  onChange={(e) =>
                    onUpdate({ overheadEurMonthly: parseFloat(e.target.value) || 0 })
                  }
                  className="mt-1 block w-full rounded-md border border-gray-300 px-2 py-1 text-sm"
                />
              </div>
            )}

            {settings.mode === 'b2b' && (
              <div>
                <label className="block text-xs text-gray-500">Hours/month</label>
                <input
                  type="number"
                  min="1"
                  value={settings.hoursPerMonth}
                  onChange={(e) =>
                    onUpdate({ hoursPerMonth: parseInt(e.target.value) || 160 })
                  }
                  className="mt-1 block w-full rounded-md border border-gray-300 px-2 py-1 text-sm"
                />
              </div>
            )}
          </div>

          <div className="rounded-md bg-gray-50 p-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-500">EUR→USD rate: </span>
                <span className="text-sm font-medium">{(fxEurToUsd ?? 1.08).toFixed(4)}</span>
                {fxLastFetched && (
                  <span className="ml-2 text-xs text-gray-400">
                    {timeAgo(fxLastFetched)}
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onRefreshFx}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={onClearOverride}
                  className={`text-xs ${fxManualOverride ? 'text-blue-600 hover:underline' : 'text-gray-400 cursor-not-allowed'}`}
                  disabled={!fxManualOverride}
                >
                  Use auto
                </button>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <input
                type="checkbox"
                id="fx-override"
                checked={fxManualOverride}
                onChange={(e) => {
                  if (e.target.checked) {
                    setFxInput(fxEurToUsd.toFixed(4))
                    onSetManualFx(fxEurToUsd)
                  } else {
                    onClearOverride()
                  }
                }}
                className="rounded"
              />
              <label htmlFor="fx-override" className="text-xs text-gray-600">
                Override manually
              </label>
            </div>

            {fxManualOverride && (
              <div className="mt-2">
                <input
                  type="number"
                  step="0.0001"
                  min="0"
                  value={fxInput}
                  onChange={(e) => setFxInput(e.target.value)}
                  onBlur={() => onSetManualFx(parseFloat(fxInput) || 1.08)}
                  className="block w-full rounded-md border border-gray-300 px-2 py-1 text-sm"
                />
              </div>
            )}
          </div>

          <div className="rounded-md bg-gray-50 p-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="rounded border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
              >
                Export Data
              </button>
              <button
                type="button"
                onClick={handleImportClick}
                className="rounded border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
              >
                Import Data
              </button>
            </div>
            {importError && (
              <p className="mt-1 text-xs text-red-500">{importError}</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
