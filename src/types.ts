export type Mode = 'b2b' | 'employee'

export type OfferPeriod = 'monthly' | 'hourly' | 'yearly'

export type OfferInput = {
  amount: number
  currency: 'EUR' | 'USD'
  type: 'net' | 'gross'
  period: OfferPeriod
}

export type Tier = {
  id: string
  label: string
  netEurMonthly: number
  rawInput?: OfferInput
}

export type Settings = {
  mode: Mode
  taxRate: number
  overheadEurMonthly: number
  hoursPerMonth: number
}

export type CalcSettings = Settings & {
  fxEurToUsd: number
}

export type AppState = {
  tiers: Tier[]
  settings: Settings
}

export type TierComputed = {
  id: string
  label: string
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
  rawInput?: OfferInput
}

export type GhostRow = {
  label: string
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
  rawInput?: OfferInput
}
