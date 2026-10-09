import type { OfferInput } from '../types'

const eurFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const eurFormatterCompact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const usdFormatterCompact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

export function formatEur(value: number): string {
  return eurFormatter.format(value)
}

export function formatUsd(value: number): string {
  return usdFormatter.format(value)
}

export function formatOfferLabel(input: OfferInput): string {
  const formatter = input.currency === 'EUR' ? eurFormatterCompact : usdFormatterCompact
  const amount = formatter.format(input.amount)
  const type = input.type === 'net' ? 'net' : 'gross'
  const period =
    input.period === 'monthly' ? '/mo' : input.period === 'hourly' ? '/hr' : '/yr'
  return `${amount} ${type}${period}`
}
