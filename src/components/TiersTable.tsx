

import { useState } from 'react'
import type { Tier, Settings, Mode, TierComputed, GhostRow } from '../types'
import { computeTierRow } from '../utils/calc'
import { explain } from '../utils/explain'
import { TierRow } from './TierRow'
import { EmptyState } from './EmptyState'
import { Tooltip } from './Tooltip'
import { formatEur, formatUsd } from '../utils/format'

type Props = {
  tiers: Tier[]
  settings: Settings
  fxEurToUsd: number
  mode: Mode
  ghostRow: GhostRow | null
  onUpdateTier: (id: string, partial: Partial<Omit<Tier, 'id'>>) => void
  onDeleteTier: (id: string) => void
  onSaveGhost?: () => void
}

type ColType = 'net' | 'gross' | 'annual' | 'hourly'

const HEADER_BG: Record<ColType, string> = {
  net: 'bg-green-100',
  gross: 'bg-blue-100',
  annual: 'bg-purple-100',
  hourly: 'bg-amber-100',
}

const CELL_BG: Record<ColType, string> = {
  net: 'bg-green-50',
  gross: 'bg-blue-50',
  annual: 'bg-purple-50',
  hourly: 'bg-amber-50',
}

type SubTable = {
  title: string
  colType: ColType
  eurKey: Exclude<keyof TierComputed, 'rawInput' | 'id' | 'label'>
  usdKey: Exclude<keyof TierComputed, 'rawInput' | 'id' | 'label'>
}

const SUB_TABLES: SubTable[] = [
  { title: 'Monthly', colType: 'net', eurKey: 'netEurMonthly', usdKey: 'netUsdMonthly' },
  { title: 'Gross Monthly', colType: 'gross', eurKey: 'brutEurMonthly', usdKey: 'brutUsdMonthly' },
  { title: 'Hourly', colType: 'hourly', eurKey: 'brutEurHourly', usdKey: 'brutUsdHourly' },
  { title: 'Annual Net', colType: 'annual', eurKey: 'annualNetEur', usdKey: 'annualNetUsd' },
  { title: 'Annual Gross', colType: 'annual', eurKey: 'annualBrutEur', usdKey: 'annualBrutUsd' },
]

function getVisibleSubTables(mode: Mode) {
  if (mode === 'employee') {
    return SUB_TABLES.filter((st) => st.title !== 'Gross Monthly' && st.title !== 'Hourly' && st.title !== 'Annual Gross')
  }
  return SUB_TABLES
}

function MobileSubTable({
  title,
  colType,
  rows,
  settings,
  mode,
  onUpdateTier,
  onDeleteTier,
  onSaveGhost,
}: {
  title: string
  colType: ColType
  rows: TierComputed[]
  settings: import('../types').CalcSettings
  mode: Mode
  onUpdateTier?: (id: string, partial: Partial<Omit<Tier, 'id'>>) => void
  onDeleteTier?: (id: string) => void
  onSaveGhost?: () => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editLabel, setEditLabel] = useState('')
  const [editNet, setEditNet] = useState('')

  const handleStartEdit = (row: TierComputed) => {
    if (row.id === 'ghost') return
    setEditingId(row.id)
    setEditLabel(row.label)
    setEditNet(row.netEurMonthly.toString())
  }

  const handleSaveEdit = (id: string) => {
    const numNet = parseFloat(editNet)
    if (!isNaN(numNet)) {
      onUpdateTier?.(id, { label: editLabel, netEurMonthly: numNet })
    }
    setEditingId(null)
  }

  const getCellValue = (row: TierComputed, key: Exclude<keyof TierComputed, 'rawInput' | 'id' | 'label'>) => {
    switch (key) {
      case 'netEurMonthly':
        return formatEur(row.netEurMonthly)
      case 'brutEurMonthly':
        return formatEur(row.brutEurMonthly)
      case 'brutEurHourly':
        return formatEur(row.brutEurHourly)
      case 'annualNetEur':
        return formatEur(row.annualNetEur)
      case 'annualBrutEur':
        return formatEur(row.annualBrutEur)
      case 'netUsdMonthly':
        return formatUsd(row.netUsdMonthly)
      case 'brutUsdMonthly':
        return formatUsd(row.brutUsdMonthly)
      case 'brutUsdHourly':
        return formatUsd(row.brutUsdHourly)
      case 'annualNetUsd':
        return formatUsd(row.annualNetUsd)
      case 'annualBrutUsd':
        return formatUsd(row.annualBrutUsd)
      default:
        return ''
    }
  }

  const eurKey = SUB_TABLES.find((st) => st.colType === colType)?.eurKey
  const usdKey = SUB_TABLES.find((st) => st.colType === colType)?.usdKey

  return (
    <div className="mb-4">
      <h4 className={`text-xs font-medium text-gray-600 px-2 py-1 ${HEADER_BG[colType]}`}>{title}</h4>
      <table className="w-full text-left">
        <thead>
          <tr className={`${HEADER_BG[colType]} border-b border-gray-300`}>
            <th className="px-2 py-1 text-xs font-medium text-gray-600">Tier</th>
            <th className="px-2 py-1 text-xs font-medium text-gray-600">💶</th>
            <th className="px-2 py-1 text-xs font-medium text-gray-600">💵</th>
            <th className="px-2 py-1"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={`${row.id === 'ghost' ? 'border-dashed border border-gray-400 bg-gray-50 opacity-80' : 'border-b border-gray-200'} ${CELL_BG[colType]}`}>
              <td className="px-2 py-1 text-sm">
                {editingId === row.id ? (
                  <input
                    type="text"
                    value={editLabel}
                    onChange={(e) => setEditLabel(e.target.value)}
                    className="w-20 rounded border border-gray-300 px-1 py-0.5 text-xs"
                  />
                ) : (
                  <span>{row.label}</span>
                )}
              </td>
              <td className="px-2 py-1 text-sm">
                {editingId === row.id && colType === 'net' ? (
                  <input
                    type="number"
                    value={editNet}
                    onChange={(e) => setEditNet(e.target.value)}
                    className="w-20 rounded border border-gray-300 px-1 py-0.5 text-xs"
                  />
                ) : eurKey ? (
                  <Tooltip text={explain(eurKey, row, settings, mode)}>
                    {getCellValue(row, eurKey)}
                  </Tooltip>
                ) : (
                  ''
                )}
              </td>
              <td className="px-2 py-1 text-sm">
                {usdKey ? (
                  <Tooltip text={explain(usdKey, row, settings, mode)}>
                    {getCellValue(row, usdKey)}
                  </Tooltip>
                ) : (
                  ''
                )}
              </td>
              <td className="px-2 py-1">
                {row.id === 'ghost' && onSaveGhost ? (
                  <button onClick={onSaveGhost} className="rounded bg-green-600 px-2 py-0.5 text-xs text-white">Save</button>
                ) : editingId === row.id ? (
                  <button onClick={() => handleSaveEdit(row.id)} className="rounded bg-blue-600 px-2 py-0.5 text-xs text-white">OK</button>
                ) : row.id !== 'ghost' ? (
                  <div className="flex gap-1">
                    <button onClick={() => handleStartEdit(row)} className="text-gray-400 hover:text-blue-600 text-xs">✎</button>
                    <button onClick={() => onDeleteTier?.(row.id)} className="text-gray-400 hover:text-red-500 text-xs">×</button>
                  </div>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function TiersTable({
  tiers,
  settings,
  fxEurToUsd,
  mode,
  ghostRow,
  onUpdateTier,
  onDeleteTier,
  onSaveGhost,
}: Props) {
  const settingsWithFx = { ...settings, fxEurToUsd }
  const computedRows: TierComputed[] = tiers
    .map((t) => computeTierRow(t, settingsWithFx, mode))
    .sort((a, b) => a.annualNetEur - b.annualNetEur)

  let allRows = computedRows
  if (ghostRow) {
    const ghost = { ...ghostRow, id: 'ghost' } as TierComputed
    const insertIndex = allRows.findIndex((r) => r.annualNetEur > ghost.annualNetEur)
    if (insertIndex === -1) {
      allRows = [...allRows, ghost]
    } else {
      allRows = [...allRows.slice(0, insertIndex), ghost, ...allRows.slice(insertIndex)]
    }
  }

  const visibleSubTables = getVisibleSubTables(mode)

  if (tiers.length === 0 && !ghostRow) {
    return <EmptyState />
  }

  return (
    <div>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left">
          <DesktopHeader mode={mode} />
          <tbody>
            {allRows.map((row) => (
              <TierRow
                key={row.id}
                tier={row}
                isGhost={row.id === 'ghost'}
                visibleKeys={getDesktopVisibleKeys(mode)}
                settings={settingsWithFx}
                mode={mode}
                onUpdate={row.id !== 'ghost' ? onUpdateTier : undefined}
                onDelete={row.id !== 'ghost' ? onDeleteTier : undefined}
                onSaveGhost={row.id === 'ghost' ? onSaveGhost : undefined}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden">
        {visibleSubTables.map((st) => (
          <MobileSubTable
            key={st.title}
            title={st.title}
            colType={st.colType}
            rows={allRows}
            settings={settingsWithFx}
            mode={mode}
            onUpdateTier={onUpdateTier}
            onDeleteTier={onDeleteTier}
            onSaveGhost={onSaveGhost}
          />
        ))}
      </div>
    </div>
  )
}

function getDesktopVisibleKeys(mode: Mode) {
  const keys: Array<Exclude<keyof TierComputed, 'rawInput'>> = ['label', 'netEurMonthly']
  if (mode === 'b2b') {
    keys.push('brutEurMonthly', 'brutEurHourly')
  }
  keys.push('annualNetEur')
  if (mode === 'b2b') {
    keys.push('annualBrutEur')
  }
  keys.push('netUsdMonthly')
  if (mode === 'b2b') {
    keys.push('brutUsdMonthly', 'brutUsdHourly')
  }
  keys.push('annualNetUsd')
  if (mode === 'b2b') {
    keys.push('annualBrutUsd')
  }
  return keys
}

function DesktopHeader({ mode }: { mode: Mode }) {
  const headers: { label: string; colType?: ColType }[] = [
    { label: 'Tier' },
    { label: 'Net 💶/mo', colType: 'net' },
  ]
  if (mode === 'b2b') {
    headers.push({ label: 'Gross 💶/mo', colType: 'gross' }, { label: 'Gross 💶/hr', colType: 'hourly' })
  }
  headers.push({ label: 'Annual 💶 Net', colType: 'annual' })
  if (mode === 'b2b') {
    headers.push({ label: 'Annual 💶 Gross', colType: 'annual' })
  }
  headers.push({ label: 'Net 💵/mo', colType: 'net' })
  if (mode === 'b2b') {
    headers.push({ label: 'Gross 💵/mo', colType: 'gross' }, { label: 'Gross 💵/hr', colType: 'hourly' })
  }
  headers.push({ label: 'Annual 💵 Net', colType: 'annual' })
  if (mode === 'b2b') {
    headers.push({ label: 'Annual 💵 Gross', colType: 'annual' })
  }

  return (
    <thead>
      <tr className="border-b border-gray-300 bg-gray-100">
        {headers.map((h) => (
          <th key={h.label} className={`px-3 py-2 text-xs font-medium text-gray-600 ${h.colType ? HEADER_BG[h.colType] : ''}`}>
            {h.label}
          </th>
        ))}
        <th className="px-2 py-2 text-xs font-medium text-gray-500"></th>
      </tr>
    </thead>
  )
}
