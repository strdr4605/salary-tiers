import type { Mode, CalcSettings } from '../types'

export type OfferPeriod = 'monthly' | 'hourly' | 'yearly'

export type OfferInput = {
  amount: number
  currency: 'EUR' | 'USD'
  type: 'net' | 'gross'
  period: OfferPeriod
}

export function normalizeOffer(
  offer: OfferInput,
  settings: CalcSettings,
  mode: Mode,
): number {
  const { taxRate, overheadEurMonthly, hoursPerMonth, fxEurToUsd } = settings

  let grossEurMonthly: number

  if (offer.currency === 'USD') {
    const amountEur = offer.amount / fxEurToUsd
    grossEurMonthly = toMonthly(amountEur, offer.period, hoursPerMonth)
  } else {
    grossEurMonthly = toMonthly(offer.amount, offer.period, hoursPerMonth)
  }

  let netEurMonthly: number
  if (offer.type === 'net') {
    if (mode === 'b2b') {
      netEurMonthly = grossEurMonthly - overheadEurMonthly
    } else {
      netEurMonthly = grossEurMonthly
    }
  } else {
    if (mode === 'b2b') {
      netEurMonthly = grossEurMonthly * (1 - taxRate) - overheadEurMonthly
    } else {
      netEurMonthly = grossEurMonthly * (1 - taxRate)
    }
  }

  return Math.max(0, netEurMonthly)
}

function toMonthly(amount: number, period: OfferPeriod, hoursPerMonth: number): number {
  switch (period) {
    case 'hourly':
      return amount * hoursPerMonth
    case 'yearly':
      return amount / 12
    case 'monthly':
    default:
      return amount
  }
}
