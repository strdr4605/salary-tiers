import { describe, it, expect } from 'vitest'
import { explain } from './explain'
import { computeTierRow } from './calc'
import type { CalcSettings, TierComputed } from '../types'

const settings: CalcSettings = {
  mode: 'b2b',
  taxRate: 0.2,
  overheadEurMonthly: 200,
  hoursPerMonth: 160,
  fxEurToUsd: 1.08,
}

const row: TierComputed = {
  id: 'a',
  label: 'A',
  netEurMonthly: 4000,
  brutEurMonthly: 5250,
  brutEurHourly: 32.8125,
  annualNetEur: 48000,
  annualBrutEur: 63000,
  annualNetUsd: 51840,
  annualBrutUsd: 68040,
  netUsdMonthly: 4320,
  brutUsdMonthly: 5670,
  brutUsdHourly: 35.4375,
}

const employeeSettings: CalcSettings = {
  mode: 'employee',
  taxRate: 0.25,
  overheadEurMonthly: 0,
  hoursPerMonth: 160,
  fxEurToUsd: 1.08,
}

const employeeRow: TierComputed = {
  id: 'b',
  label: 'B',
  netEurMonthly: 4000,
  brutEurMonthly: 4000,
  brutEurHourly: 25,
  annualNetEur: 48000,
  annualBrutEur: 48000,
  annualNetUsd: 51840,
  annualBrutUsd: 51840,
  netUsdMonthly: 4320,
  brutUsdMonthly: 4320,
  brutUsdHourly: 27,
}

describe('explain', () => {
  describe('B2B mode', () => {
    it('explains brutEurMonthly using gross', () => {
      const text = explain('brutEurMonthly', row, settings, 'b2b')
      expect(text).toBe(
        'Gross monthly = (€4,000.00 net take-home + €200.00 overhead added back) ÷ (1 − 0.20 tax) = €5,250.00. Net is after overhead; overhead is added back to recover what was already paid out.',
      )
    })

    it('explains brutEurHourly', () => {
      const text = explain('brutEurHourly', row, settings, 'b2b')
      expect(text).toBe('Gross hourly = €5,250.00 gross monthly ÷ 160 hours/month = €32.81')
    })

    it('explains annualNetEur', () => {
      const text = explain('annualNetEur', row, settings, 'b2b')
      expect(text).toBe('Annual net = €4,000.00 net monthly × 12 months = €48,000.00')
    })

    it('explains annualBrutEur', () => {
      const text = explain('annualBrutEur', row, settings, 'b2b')
      expect(text).toBe('Annual gross = €5,250.00 gross monthly × 12 months = €63,000.00')
    })

    it('explains netUsdMonthly', () => {
      const text = explain('netUsdMonthly', row, settings, 'b2b')
      expect(text).toBe('Net USD monthly = €4,000.00 × 1.08 EUR→USD rate = $4,320.00')
    })

    it('explains brutUsdMonthly', () => {
      const text = explain('brutUsdMonthly', row, settings, 'b2b')
      expect(text).toBe('Gross USD monthly = €5,250.00 × 1.08 EUR→USD rate = $5,670.00')
    })

    it('explains brutUsdHourly', () => {
      const text = explain('brutUsdHourly', row, settings, 'b2b')
      expect(text).toBe('Gross USD hourly = €32.81 × 1.08 EUR→USD rate = $35.44')
    })

    it('explains annualNetUsd', () => {
      const text = explain('annualNetUsd', row, settings, 'b2b')
      expect(text).toBe('Annual net USD = €48,000.00 × 1.08 EUR→USD rate = $51,840.00')
    })

    it('explains annualBrutUsd', () => {
      const text = explain('annualBrutUsd', row, settings, 'b2b')
      expect(text).toBe('Annual gross USD = €63,000.00 × 1.08 EUR→USD rate = $68,040.00')
    })
  })

  describe('employee mode', () => {
    it('explains brutEurMonthly with 0% tax note', () => {
      const text = explain('brutEurMonthly', employeeRow, employeeSettings, 'employee')
      expect(text).toBe('Gross monthly = €4,000.00 net (employee mode: 0% tax applied) = €4,000.00')
    })

    it('explains brutEurHourly for employee', () => {
      const text = explain('brutEurHourly', employeeRow, employeeSettings, 'employee')
      expect(text).toBe('Gross hourly = €4,000.00 gross monthly ÷ 160 hours/month = €25.00')
    })
  })

  describe('netEurMonthly with rawInput', () => {
    it('explains from raw gross EUR input (B2B)', () => {
      const rowWithRaw = {
        ...row,
        netEurMonthly: 3800,
        rawInput: { amount: 5000, currency: 'EUR' as const, type: 'gross' as const, period: 'monthly' as const },
      }
      const text = explain('netEurMonthly', rowWithRaw, settings, 'b2b')
      expect(text).toBe(
        'Net monthly derived from €5,000 gross/mo (EUR); 0.20 tax applied; €200.00 overhead subtracted = €3,800.00.',
      )
    })

    it('explains from raw net input', () => {
      const rowWithRaw = {
        ...row,
        rawInput: { amount: 4000, currency: 'EUR' as const, type: 'net' as const, period: 'monthly' as const },
      }
      const text = explain('netEurMonthly', rowWithRaw, settings, 'b2b')
      expect(text).toBe(
        'Net monthly derived from €4,000 net/mo (EUR); 0.20 tax applied; €200.00 overhead subtracted = €4,000.00.',
      )
    })

    it('explains from raw USD input using FX', () => {
      const rowWithRaw = {
        ...row,
        netEurMonthly: 4000,
        rawInput: { amount: 5400, currency: 'USD' as const, type: 'gross' as const, period: 'monthly' as const },
      }
      const text = explain('netEurMonthly', rowWithRaw, settings, 'b2b')
      expect(text).toContain('$5,400 gross/mo (USD)')
      expect(text).toContain('€4,000.00')
    })

    it('explains from raw input for employee mode (no overhead, 0% tax)', () => {
      const rowWithRaw = {
        ...employeeRow,
        rawInput: { amount: 5000, currency: 'EUR' as const, type: 'gross' as const, period: 'monthly' as const },
      }
      const text = explain('netEurMonthly', rowWithRaw, employeeSettings, 'employee')
      expect(text).toContain('employee 0% tax applied')
      expect(text).not.toContain('overhead')
    })

    it('handles yearly period', () => {
      const rowWithRaw = {
        ...row,
        rawInput: { amount: 72000, currency: 'EUR' as const, type: 'net' as const, period: 'yearly' as const },
      }
      const text = explain('netEurMonthly', rowWithRaw, settings, 'b2b')
      expect(text).toContain('net/yr')
    })

    it('handles hourly period (B2B only)', () => {
      const rowWithRaw = {
        ...row,
        rawInput: { amount: 30, currency: 'EUR' as const, type: 'gross' as const, period: 'hourly' as const },
      }
      const text = explain('netEurMonthly', rowWithRaw, settings, 'b2b')
      expect(text).toContain('gross/hr')
    })
  })

  describe('netEurMonthly without rawInput', () => {
    it('falls back to simple explanation', () => {
      const text = explain('netEurMonthly', row, settings, 'b2b')
      expect(text).toBe('Net monthly = input value = €4,000.00')
    })
  })

  describe('formatting', () => {
    it('uses percentage formatting for tax rate', () => {
      const text = explain('brutEurMonthly', row, { ...settings, taxRate: 0.07 }, 'b2b')
      expect(text).toContain('0.07 tax')
    })

    it('handles overhead of zero', () => {
      const zeroSettings = { ...settings, overheadEurMonthly: 0 }
      const freshRow = computeTierRow(
        { id: 'a', label: 'A', netEurMonthly: 4000 },
        zeroSettings,
        'b2b',
      )
      const text = explain('brutEurMonthly', freshRow, zeroSettings, 'b2b')
      expect(text).toBe('Gross monthly = (€4,000.00 net take-home + €0.00 overhead added back) ÷ (1 − 0.20 tax) = €5,000.00. Net is after overhead; overhead is added back to recover what was already paid out.')
    })
  })
})