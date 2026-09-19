import { describe, it, expect } from 'vitest'
import { normalizeOffer } from './offer'
import { computeTierRow } from './calc'
import type { CalcSettings } from '../types'

const settings: CalcSettings = {
  mode: 'b2b',
  taxRate: 0.2,
  overheadEurMonthly: 200,
  hoursPerMonth: 160,
  fxEurToUsd: 1.08,
}

const employeeSettings: CalcSettings = {
  mode: 'employee',
  taxRate: 0.25,
  overheadEurMonthly: 0,
  hoursPerMonth: 160,
  fxEurToUsd: 1.08,
}

describe('normalizeOffer', () => {
  describe('B2B mode', () => {
    it('returns net input as-is (overhead is added back when computing gross)', () => {
      const offer = { amount: 4000, currency: 'EUR' as const, type: 'net' as const, period: 'monthly' as const }
      expect(normalizeOffer(offer, settings, 'b2b')).toBe(4000)
    })

    it('converts hourly net to monthly net', () => {
      const offer = { amount: 25, currency: 'EUR' as const, type: 'net' as const, period: 'hourly' as const }
      expect(normalizeOffer(offer, settings, 'b2b')).toBe(25 * 160)
    })

    it('converts yearly net to monthly net', () => {
      const offer = { amount: 60000, currency: 'EUR' as const, type: 'net' as const, period: 'yearly' as const }
      expect(normalizeOffer(offer, settings, 'b2b')).toBe(60000 / 12)
    })

    it('converts USD net to EUR using fx rate', () => {
      const offer = { amount: 4320, currency: 'USD' as const, type: 'net' as const, period: 'monthly' as const }
      expect(normalizeOffer(offer, settings, 'b2b')).toBeCloseTo(4320 / 1.08, 6)
    })

    it('derives net from gross by applying tax and subtracting overhead', () => {
      const offer = { amount: 6000, currency: 'EUR' as const, type: 'gross' as const, period: 'monthly' as const }
      expect(normalizeOffer(offer, settings, 'b2b')).toBe(6000 * 0.8 - 200)
    })

    it('clamps net to zero when overhead exceeds gross take-home', () => {
      const offer = { amount: 100, currency: 'EUR' as const, type: 'gross' as const, period: 'monthly' as const }
      expect(normalizeOffer(offer, settings, 'b2b')).toBe(0)
    })
  })

  describe('employee mode', () => {
    it('returns net input as-is', () => {
      const offer = { amount: 4000, currency: 'EUR' as const, type: 'net' as const, period: 'monthly' as const }
      expect(normalizeOffer(offer, employeeSettings, 'employee')).toBe(4000)
    })

    it('derives net from gross by applying tax only', () => {
      const offer = { amount: 5000, currency: 'EUR' as const, type: 'gross' as const, period: 'monthly' as const }
      expect(normalizeOffer(offer, employeeSettings, 'employee')).toBe(5000 * 0.75)
    })
  })
})

describe('computeTierRow', () => {
  it('sets gross equal to net for employee mode (0% tax)', () => {
    const tier = { id: 'a', label: 'A', netEurMonthly: 4000 }
    const row = computeTierRow(tier, employeeSettings, 'employee')
    expect(row.brutEurMonthly).toBe(4000)
    expect(row.netEurMonthly).toBe(4000)
  })

  it('computes gross from net as (net + overhead) / (1 - taxRate) for B2B mode', () => {
    const tier = { id: 'a', label: 'A', netEurMonthly: 4000 }
    const row = computeTierRow(tier, settings, 'b2b')
    expect(row.brutEurMonthly).toBeCloseTo((4000 + 200) / 0.8, 6)
  })

  it('computes hourly gross by dividing monthly gross by hoursPerMonth', () => {
    const tier = { id: 'a', label: 'A', netEurMonthly: 4000 }
    const row = computeTierRow(tier, settings, 'b2b')
    expect(row.brutEurHourly).toBeCloseTo(row.brutEurMonthly / 160, 6)
  })

  it('computes annual figures as monthly * 12', () => {
    const tier = { id: 'a', label: 'A', netEurMonthly: 4000 }
    const row = computeTierRow(tier, settings, 'b2b')
    expect(row.annualNetEur).toBe(4000 * 12)
    expect(row.annualBrutEur).toBeCloseTo(row.brutEurMonthly * 12, 6)
  })

  it('converts EUR figures to USD using fxEurToUsd', () => {
    const tier = { id: 'a', label: 'A', netEurMonthly: 4000 }
    const row = computeTierRow(tier, settings, 'b2b')
    expect(row.netUsdMonthly).toBeCloseTo(4000 * 1.08, 6)
    expect(row.brutUsdMonthly).toBeCloseTo(row.brutEurMonthly * 1.08, 6)
    expect(row.brutUsdHourly).toBeCloseTo(row.brutEurHourly * 1.08, 6)
  })

  it('round-trips B2B gross through normalizeOffer + computeTierRow', () => {
    const gross = 6000
    const offer = { amount: gross, currency: 'EUR' as const, type: 'gross' as const, period: 'monthly' as const }
    const net = normalizeOffer(offer, settings, 'b2b')
    const row = computeTierRow({ id: 'g', label: 'g', netEurMonthly: net }, settings, 'b2b')
    expect(row.brutEurMonthly).toBeCloseTo(gross, 6)
  })

  it('forces 0% tax in employee mode regardless of settings.taxRate (Moldova IT park)', () => {
    const tier = { id: 'a', label: 'A', netEurMonthly: 4000 }
    const moldovaEmployee: CalcSettings = { ...employeeSettings, taxRate: 0.07 }
    const row = computeTierRow(tier, moldovaEmployee, 'employee')
    expect(row.brutEurMonthly).toBe(4000)
  })
})
