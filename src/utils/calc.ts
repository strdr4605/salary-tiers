import type { Mode, CalcSettings, Tier, TierComputed } from '../types'

export function computeTierRow(
  tier: Tier,
  settings: CalcSettings,
  mode: Mode,
): TierComputed {
  const { taxRate, overheadEurMonthly, hoursPerMonth, fxEurToUsd } = settings

  const net = tier.netEurMonthly

  let brutEurMonthly: number
  if (mode === 'b2b') {
    brutEurMonthly = (net + overheadEurMonthly) / (1 - taxRate)
  } else {
    brutEurMonthly = net
  }

  const brutEurHourly = brutEurMonthly / hoursPerMonth
  const annualNetEur = net * 12
  const annualBrutEur = brutEurMonthly * 12
  const netUsdMonthly = net * fxEurToUsd
  const brutUsdMonthly = brutEurMonthly * fxEurToUsd
  const brutUsdHourly = brutEurHourly * fxEurToUsd
  const annualNetUsd = annualNetEur * fxEurToUsd
  const annualBrutUsd = annualBrutEur * fxEurToUsd

  return {
    id: tier.id,
    label: tier.label,
    netEurMonthly: net,
    brutEurMonthly,
    brutEurHourly,
    annualNetEur,
    annualBrutEur,
    annualNetUsd,
    annualBrutUsd,
    netUsdMonthly,
    brutUsdMonthly,
    brutUsdHourly,
    rawInput: tier.rawInput,
  }
}
