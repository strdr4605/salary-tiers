export type Mode = 'b2b' | 'employee'

export type Tier = {
  id: string
  label: string
  emoji: string
  netEurMonthly: number
}

export type Settings = {
  mode: Mode
  taxRate: number
  overheadEurMonthly: number
  hoursPerMonth: number
  fxEurToUsd: number
  fxLastFetched: number | null
  fxManualOverride: boolean
}

export type AppState = {
  tiers: Tier[]
  settings: Settings
}

export type TierComputed = {
  id: string
  label: string
  emoji: string
  netEurMonthly: number
  brutEurMonthly: number
  brutEurHourly: number
  annualNetEur: number
  annualBrutEur: number
  annualNetUsd: number
  annualBrutUsd: number
  netUsdMonthly: number
  brutUsdMonthly: number
  brutUsdHourly: number
}

export type GhostRow = {
  label: string
  emoji: string
  netEurMonthly: number
  brutEurMonthly: number
  brutEurHourly: number
  annualNetEur: number
  annualBrutEur: number
  annualNetUsd: number
  annualBrutUsd: number
  netUsdMonthly: number
  brutUsdMonthly: number
  brutUsdHourly: number
}
