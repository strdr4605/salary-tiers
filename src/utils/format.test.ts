import { describe, it, expect } from 'vitest'
import { formatEur, formatUsd, formatOfferLabel } from './format'

describe('formatEur / formatUsd', () => {
  it('formats EUR with 2 decimals and symbol', () => {
    expect(formatEur(1234.5)).toBe('€1,234.50')
  })
  it('formats USD with 2 decimals and symbol', () => {
    expect(formatUsd(1234.5)).toBe('$1,234.50')
  })
})

describe('formatOfferLabel', () => {
  it('formats EUR gross monthly with no decimals', () => {
    expect(
      formatOfferLabel({ amount: 5000, currency: 'EUR', type: 'gross', period: 'monthly' }),
    ).toBe('€5,000 gross/mo')
  })

  it('formats USD net yearly', () => {
    expect(
      formatOfferLabel({ amount: 72000, currency: 'USD', type: 'net', period: 'yearly' }),
    ).toBe('$72,000 net/yr')
  })

  it('formats EUR gross hourly', () => {
    expect(
      formatOfferLabel({ amount: 30, currency: 'EUR', type: 'gross', period: 'hourly' }),
    ).toBe('€30 gross/hr')
  })

  it('handles decimals gracefully (rounds for compact display)', () => {
    expect(
      formatOfferLabel({ amount: 5234.7, currency: 'EUR', type: 'gross', period: 'monthly' }),
    ).toBe('€5,235 gross/mo')
  })
})