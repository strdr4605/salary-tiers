import { useState } from 'react'
import type { CalcSettings, Mode, Tier, TierComputed } from '../types'
import { formatEur, formatUsd } from '../utils/format'
import { explain } from '../utils/explain'
import { Tooltip } from './Tooltip'

type DisplayKey = Exclude<keyof TierComputed, 'rawInput'>
type Props = {
  tier: TierComputed
  isGhost?: boolean
  visibleKeys: DisplayKey[]
  settings: CalcSettings
  mode: Mode
  onUpdate?: (id: string, partial: Partial<Omit<Tier, 'id'>>) => void
  onDelete?: (id: string) => void
  onSaveGhost?: () => void
}

type ColType = 'label' | 'net' | 'gross' | 'annual' | 'hourly'

type ColDef = {
  key: DisplayKey
  header: string
  fmt: (value: number | string, row: TierComputed) => string
  editable?: boolean
  colType?: ColType
}

const BG_CLASSES: Record<ColType, string> = {
  label: '',
  net: 'bg-green-50',
  gross: 'bg-blue-50',
  annual: 'bg-purple-50',
  hourly: 'bg-amber-50',
}

const COLS: ColDef[] = [
  { key: 'label', header: 'Tier', fmt: (v) => `${v}`, editable: true, colType: 'label' },
  { key: 'netEurMonthly', header: 'Net 💶/mo', fmt: (v) => formatEur(v as number), editable: true, colType: 'net' },
  { key: 'brutEurMonthly', header: 'Gross 💶/mo', fmt: (v) => formatEur(v as number), colType: 'gross' },
  { key: 'brutEurHourly', header: 'Gross 💶/hr', fmt: (v) => formatEur(v as number), colType: 'hourly' },
  { key: 'annualNetEur', header: 'Annual 💶 Net', fmt: (v) => formatEur(v as number), colType: 'annual' },
  { key: 'annualBrutEur', header: 'Annual 💶 Gross', fmt: (v) => formatEur(v as number), colType: 'annual' },
  { key: 'netUsdMonthly', header: 'Net 💵/mo', fmt: (v) => formatUsd(v as number), colType: 'net' },
  { key: 'brutUsdMonthly', header: 'Gross 💵/mo', fmt: (v) => formatUsd(v as number), colType: 'gross' },
  { key: 'brutUsdHourly', header: 'Gross 💵/hr', fmt: (v) => formatUsd(v as number), colType: 'hourly' },
  { key: 'annualNetUsd', header: 'Annual 💵 Net', fmt: (v) => formatUsd(v as number), colType: 'annual' },
  { key: 'annualBrutUsd', header: 'Annual 💵 Gross', fmt: (v) => formatUsd(v as number), colType: 'annual' },
]

const COL_MAP = new Map(COLS.map((c) => [c.key, c]))

export function TierRow({
  tier,
  isGhost,
  visibleKeys,
  settings,
  mode,
  onUpdate,
  onDelete,
  onSaveGhost,
}: Props) {
  const [editingLabel, setEditingLabel] = useState(tier.label)
  const [editingNet, setEditingNet] = useState(tier.netEurMonthly.toString())

  const handleLabelBlur = () => {
    if (editingLabel !== tier.label && onUpdate) {
      onUpdate(tier.id, { label: editingLabel })
    }
  }

  const handleNetBlur = () => {
    const numNet = parseFloat(editingNet)
    if (!isNaN(numNet) && numNet !== tier.netEurMonthly && onUpdate) {
      onUpdate(tier.id, { netEurMonthly: numNet })
    }
  }

  return (
    <tr className={`${isGhost ? 'border-dashed border-2 border-gray-400 bg-gray-50 opacity-80' : 'border-b border-gray-200 hover:bg-gray-50'}`}>
      {visibleKeys.map((key) => {
        const col = COL_MAP.get(key)!
        return (
          <td key={col.key} className={`px-3 py-2 text-sm ${col.colType ? BG_CLASSES[col.colType] : ''}`}>
            {col.editable && !isGhost && onUpdate ? (
              col.key === 'label' ? (
                <input
                  type="text"
                  value={editingLabel}
                  onChange={(e) => setEditingLabel(e.target.value)}
                  onBlur={handleLabelBlur}
                  className="w-24 rounded border border-gray-300 bg-white px-1 py-0.5 text-sm"
                />
              ) : col.key === 'netEurMonthly' ? (
                <input
                  type="number"
                  value={editingNet}
                  onChange={(e) => setEditingNet(e.target.value)}
                  onBlur={handleNetBlur}
                  className="w-24 rounded border border-gray-300 bg-white px-1 py-0.5 text-sm"
                />
              ) : null
            ) : (
              <Tooltip text={explain(col.key, tier, settings, mode)}>
                {col.fmt(tier[col.key], tier)}
              </Tooltip>
            )}
          </td>
        )
      })}
      {isGhost && onSaveGhost && (
        <td className="px-2 py-2">
          <button
            type="button"
            onClick={onSaveGhost}
            className="rounded bg-green-600 px-2 py-1 text-xs font-medium text-white hover:bg-green-700"
          >
            Save
          </button>
        </td>
      )}
      {onUpdate && !isGhost && (
        <td className="px-2 py-2">
          <button
            type="button"
            onClick={() => onDelete?.(tier.id)}
            className="text-gray-400 hover:text-red-500 text-lg leading-none"
          >
            ×
          </button>
        </td>
      )}
    </tr>
  )
}
