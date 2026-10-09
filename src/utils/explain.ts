import type { CalcSettings, Mode, TierComputed } from '../types'
import { formatEur, formatUsd, formatOfferLabel } from './format'

const fx = (r: number) => r.toFixed(2)

export function explain(
  key: keyof TierComputed,
  row: TierComputed,
  settings: CalcSettings,
  mode: Mode,
): string {
  const { taxRate, hoursPerMonth, fxEurToUsd } = settings
  const taxStr = taxRate.toFixed(2)

  switch (key) {
    case 'netEurMonthly': {
      const raw = row.rawInput
      if (raw) {
        const parts: string[] = []
        parts.push(`Net monthly derived from ${formatOfferLabel(raw)} (${raw.currency})`)
        if (mode === 'employee') {
          parts.push(`employee 0% tax applied`)
        } else {
          parts.push(`${taxStr} tax applied`)
          parts.push(`€${settings.overheadEurMonthly.toFixed(2)} overhead subtracted`)
        }
        return `${parts.join('; ')} = ${formatEur(row.netEurMonthly)}.`
      }
      return `Net monthly = input value = ${formatEur(row.netEurMonthly)}`
    }
    case 'brutEurMonthly': {
      if (mode === 'employee') {
        return `Gross monthly = ${formatEur(row.netEurMonthly)} net (employee mode: 0% tax applied) = ${formatEur(row.brutEurMonthly)}`
      }
      return `Gross monthly = (${formatEur(row.netEurMonthly)} net take-home + ${formatEur(settings.overheadEurMonthly)} overhead added back) ÷ (1 − ${taxStr} tax) = ${formatEur(row.brutEurMonthly)}. Net is after overhead; overhead is added back to recover what was already paid out.`
    }
    case 'brutEurHourly':
      return `Gross hourly = ${formatEur(row.brutEurMonthly)} gross monthly ÷ ${hoursPerMonth} hours/month = ${formatEur(row.brutEurHourly)}`
    case 'annualNetEur':
      return `Annual net = ${formatEur(row.netEurMonthly)} net monthly × 12 months = ${formatEur(row.annualNetEur)}`
    case 'annualBrutEur':
      return `Annual gross = ${formatEur(row.brutEurMonthly)} gross monthly × 12 months = ${formatEur(row.annualBrutEur)}`
    case 'netUsdMonthly':
      return `Net USD monthly = ${formatEur(row.netEurMonthly)} × ${fx(fxEurToUsd)} EUR→USD rate = ${formatUsd(row.netUsdMonthly)}`
    case 'brutUsdMonthly':
      return `Gross USD monthly = ${formatEur(row.brutEurMonthly)} × ${fx(fxEurToUsd)} EUR→USD rate = ${formatUsd(row.brutUsdMonthly)}`
    case 'brutUsdHourly':
      return `Gross USD hourly = ${formatEur(row.brutEurHourly)} × ${fx(fxEurToUsd)} EUR→USD rate = ${formatUsd(row.brutUsdHourly)}`
    case 'annualNetUsd':
      return `Annual net USD = ${formatEur(row.annualNetEur)} × ${fx(fxEurToUsd)} EUR→USD rate = ${formatUsd(row.annualNetUsd)}`
    case 'annualBrutUsd':
      return `Annual gross USD = ${formatEur(row.annualBrutEur)} × ${fx(fxEurToUsd)} EUR→USD rate = ${formatUsd(row.annualBrutUsd)}`
    case 'id':
    case 'label':
    case 'rawInput':
      return ''
  }
}