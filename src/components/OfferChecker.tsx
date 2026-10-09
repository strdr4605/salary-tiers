import { useState } from 'react'
import type { Settings, Mode, GhostRow, OfferInput, OfferPeriod } from '../types'
import { normalizeOffer } from '../utils/offer'
import { computeTierRow } from '../utils/calc'
import { formatOfferLabel } from '../utils/format'

type Props = {
  settings: Settings
  fxEurToUsd: number
  mode: Mode
  onGhostRow: (row: GhostRow | null) => void
}

export function OfferChecker({ settings, fxEurToUsd, mode, onGhostRow }: Props) {
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState<'EUR' | 'USD'>('EUR')
  const [type, setType] = useState<'net' | 'gross'>('gross')
  const [period, setPeriod] = useState<OfferPeriod>('monthly')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount) return

    const numAmount = parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) return

    const offer: OfferInput = { amount: numAmount, currency, type, period }
    const settingsWithFx = { ...settings, fxEurToUsd }
    const netEurMonthly = normalizeOffer(offer, settingsWithFx, mode)

    const ghost = computeTierRow(
      { id: 'ghost', label: formatOfferLabel(offer), netEurMonthly, rawInput: offer },
      settingsWithFx,
      mode,
    )

    onGhostRow({
      label: ghost.label,
      netEurMonthly: ghost.netEurMonthly,
      brutEurMonthly: ghost.brutEurMonthly,
      brutEurHourly: ghost.brutEurHourly,
      annualNetEur: ghost.annualNetEur,
      annualBrutEur: ghost.annualBrutEur,
      annualNetUsd: ghost.annualNetUsd,
      annualBrutUsd: ghost.annualBrutUsd,
      netUsdMonthly: ghost.netUsdMonthly,
      brutUsdMonthly: ghost.brutUsdMonthly,
      brutUsdHourly: ghost.brutUsdHourly,
      rawInput: offer,
    })
  }

  const handleClear = () => {
    setAmount('')
    onGhostRow(null)
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-medium text-gray-700">Offer Checker</h3>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Amount</label>
          <input
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-32 rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as 'EUR' | 'USD')}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="EUR">EUR</option>
            <option value="USD">USD</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'net' | 'gross')}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="gross">Gross</option>
            <option value="net">Net</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Period</label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as OfferPeriod)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="monthly">Monthly</option>
            {mode === 'b2b' && <option value="hourly">Hourly</option>}
            {mode === 'b2b' && <option value="yearly">Yearly</option>}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Check
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
        >
          Clear
        </button>
      </div>
    </form>
  )
}
