import { describe, it, expect } from 'vitest'
import { parseDollarsToCents } from '@/lib/parseDollarsToCents'

describe('parseDollarsToCents', () => {
  it('converts standard dollar string', () => {
    expect(parseDollarsToCents('12.99')).toBe(1299)
  })
  it('normalizes iOS locale comma separator', () => {
    expect(parseDollarsToCents('12,99')).toBe(1299)
  })
  it('handles whole dollars without decimals', () => {
    expect(parseDollarsToCents('100')).toBe(10000)
  })
  it('handles single decimal digit', () => {
    expect(parseDollarsToCents('0.1')).toBe(10)
  })
  it('handles partial entry with trailing period', () => {
    expect(parseDollarsToCents('1.')).toBe(100)
  })
  it('returns 0 for empty string', () => {
    expect(parseDollarsToCents('')).toBe(0)
  })
  it('returns 0 for non-numeric string', () => {
    expect(parseDollarsToCents('abc')).toBe(0)
  })
  it('returns 0 for zero value', () => {
    expect(parseDollarsToCents('0.00')).toBe(0)
  })
})
