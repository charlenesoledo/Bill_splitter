// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SummarySection from '@/components/SummarySection'
import type { BillResult } from '@/engine/types'

const sampleResult: BillResult = {
  perPerson: [
    { personId: 'p1', name: 'Sarah', subtotalCents: 2800, tipCents: 450, taxCents: 200, totalCents: 3450 },
    { personId: 'p2', name: 'Marcus', subtotalCents: 2300, tipCents: 350, taxCents: 150, totalCents: 2800 },
  ],
  billTotalCents: 5100,
  tipTotalCents: 800,
  taxTotalCents: 350,
  grandTotalCents: 6250,
}

const zeroPersonResult: BillResult = {
  perPerson: [
    { personId: 'p1', name: 'Empty', subtotalCents: 0, tipCents: 0, taxCents: 0, totalCents: 0 },
  ],
  billTotalCents: 0,
  tipTotalCents: 0,
  taxTotalCents: 0,
  grandTotalCents: 0,
}

beforeEach(() => {
  Object.assign(navigator, {
    clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
  })
})

describe('SummarySection (SUMM-01 — per-person totals)', () => {
  it('renders heading "Summary"', () => {
    render(<SummarySection result={sampleResult} />)
    expect(screen.getByRole('heading', { name: /summary/i })).toBeInTheDocument()
  })

  it('renders each person name', () => {
    render(<SummarySection result={sampleResult} />)
    expect(screen.getByText('Sarah')).toBeInTheDocument()
    expect(screen.getByText('Marcus')).toBeInTheDocument()
  })

  it('renders Items label and formatted cents value ($28.00 for 2800 cents)', () => {
    render(<SummarySection result={sampleResult} />)
    const itemsLabels = screen.getAllByText('Items')
    expect(itemsLabels.length).toBeGreaterThan(0)
    expect(screen.getByText('$28.00')).toBeInTheDocument()
  })

  it('renders Tip label and formatted cents value ($4.50 for 450 cents)', () => {
    render(<SummarySection result={sampleResult} />)
    const tipLabels = screen.getAllByText('Tip')
    expect(tipLabels.length).toBeGreaterThan(0)
    expect(screen.getByText('$4.50')).toBeInTheDocument()
  })

  it('renders Tax label and formatted cents value ($2.00 for 200 cents)', () => {
    render(<SummarySection result={sampleResult} />)
    const taxLabels = screen.getAllByText('Tax')
    expect(taxLabels.length).toBeGreaterThan(0)
    expect(screen.getByText('$2.00')).toBeInTheDocument()
  })

  it('renders Total label and formatted cents value per person ($34.50 for 3450 cents)', () => {
    render(<SummarySection result={sampleResult} />)
    expect(screen.getByText('$34.50')).toBeInTheDocument()
  })

  it('renders grand total row using result.grandTotalCents ($62.50 for 6250 cents)', () => {
    render(<SummarySection result={sampleResult} />)
    expect(screen.getByText('$62.50')).toBeInTheDocument()
  })

  it('renders a person with $0 total (not hidden)', () => {
    render(<SummarySection result={zeroPersonResult} />)
    expect(screen.getByText('Empty')).toBeInTheDocument()
    expect(screen.getAllByText('$0.00').length).toBeGreaterThan(0)
  })

  it('shows empty state when result is null', () => {
    render(<SummarySection result={null} />)
    expect(screen.getByText('Add people and items above to see the split')).toBeInTheDocument()
  })
})

describe('SummarySection (SUMM-02 — clipboard copy)', () => {
  it('Copy button is disabled when result is null', () => {
    render(<SummarySection result={null} />)
    expect(screen.getByRole('button', { name: /copy summary/i })).toBeDisabled()
  })

  it('clicking Copy button calls navigator.clipboard.writeText with correct plain-text format', async () => {
    const user = userEvent.setup()
    render(<SummarySection result={sampleResult} />)
    await user.click(screen.getByRole('button', { name: /copy summary/i }))
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      'Bill split:\nSarah: $34.50\nMarcus: $28.00\nTotal: $62.50'
    )
  })

  it('Copy button label changes to "Copied!" after a successful click', async () => {
    const user = userEvent.setup()
    render(<SummarySection result={sampleResult} />)
    await user.click(screen.getByRole('button', { name: /copy summary/i }))
    expect(screen.getByRole('button', { name: /copied!/i })).toBeInTheDocument()
  })

  it('Copy button label reverts to "Copy Summary" after 2000ms', async () => {
    vi.useFakeTimers()
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<SummarySection result={sampleResult} />)
    await user.click(screen.getByRole('button', { name: /copy summary/i }))
    expect(screen.getByRole('button', { name: /copied!/i })).toBeInTheDocument()
    vi.advanceTimersByTime(2000)
    expect(screen.getByRole('button', { name: /copy summary/i })).toBeInTheDocument()
    vi.useRealTimers()
  })
})
