// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TaxSection from '@/components/TaxSection'
import type { TaxSplitMode } from '@/engine/types'

describe('TaxSection (TAX-01 — tax dollar input)', () => {
  it('renders the section heading "Tax"', () => {
    const dispatch = vi.fn()
    render(<TaxSection taxCents={0} taxSplitMode="proportional" dispatch={dispatch} />)
    expect(screen.getByText('Tax')).toBeInTheDocument()
  })

  it('shows tax amount input with placeholder "0.00"', () => {
    const dispatch = vi.fn()
    render(<TaxSection taxCents={0} taxSplitMode="proportional" dispatch={dispatch} />)
    expect(screen.getByPlaceholderText('0.00')).toBeInTheDocument()
  })

  it('dispatches SET_TAX_CENTS with integer cents on blur', async () => {
    const dispatch = vi.fn()
    render(<TaxSection taxCents={0} taxSplitMode="proportional" dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('0.00')
    await userEvent.type(input, '8.50')
    await userEvent.tab() // trigger blur
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TAX_CENTS', taxCents: 850 })
  })

  it('dispatches SET_TAX_CENTS with 0 for empty input on blur', async () => {
    const dispatch = vi.fn()
    render(<TaxSection taxCents={0} taxSplitMode="proportional" dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('0.00')
    await userEvent.clear(input)
    await userEvent.tab()
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TAX_CENTS', taxCents: 0 })
  })
})

describe('TaxSection (TAX-02 — split mode)', () => {
  it('renders Equal and Proportional split mode options', () => {
    const dispatch = vi.fn()
    render(<TaxSection taxCents={0} taxSplitMode="proportional" dispatch={dispatch} />)
    expect(screen.getByRole('radio', { name: /equal/i })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /proportional/i })).toBeInTheDocument()
  })

  it('dispatches SET_TAX_SPLIT_MODE with "equal" when Equal selected', async () => {
    const dispatch = vi.fn()
    render(<TaxSection taxCents={0} taxSplitMode="proportional" dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('radio', { name: /equal/i }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TAX_SPLIT_MODE', mode: 'equal' })
  })

  it('dispatches SET_TAX_SPLIT_MODE with "proportional" when Proportional selected', async () => {
    const dispatch = vi.fn()
    render(<TaxSection taxCents={0} taxSplitMode="equal" dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('radio', { name: /proportional/i }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TAX_SPLIT_MODE', mode: 'proportional' })
  })
})

describe('TaxSection (INT-01 — prop sync)', () => {
  it('input is empty when taxCents prop is 0 on initial render', () => {
    const dispatch = vi.fn()
    render(<TaxSection taxCents={0} taxSplitMode="proportional" dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('0.00') as HTMLInputElement
    expect(input.value).toBe('')
  })

  it('input shows formatted value when taxCents prop is non-zero on initial render', () => {
    const dispatch = vi.fn()
    render(<TaxSection taxCents={850} taxSplitMode="proportional" dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('0.00') as HTMLInputElement
    expect(input.value).toBe('8.50')
  })

  it('input clears when taxCents prop resets to 0 after being non-zero', () => {
    const dispatch = vi.fn()
    const { rerender } = render(
      <TaxSection taxCents={850} taxSplitMode="proportional" dispatch={dispatch} />
    )
    const input = screen.getByPlaceholderText('0.00') as HTMLInputElement
    expect(input.value).toBe('8.50')

    rerender(<TaxSection taxCents={0} taxSplitMode="proportional" dispatch={dispatch} />)
    expect(input.value).toBe('')
  })
})

describe('TaxSection (TAX-03 — tax % mode)', () => {
  const BILL_TOTAL = 10000 // $100.00 — makes math verifiable: 8.5% = 850 cents exactly

  it('renders mode toggle with "$" and "%" options', () => {
    const dispatch = vi.fn()
    // @ts-expect-error billTotalCents not yet on TaxSection props — RED phase
    render(<TaxSection taxCents={0} taxSplitMode="proportional" billTotalCents={BILL_TOTAL} dispatch={dispatch} />)
    expect(screen.getByRole('radio', { name: '$' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '%' })).toBeInTheDocument()
  })

  it('dollar mode is selected by default', () => {
    const dispatch = vi.fn()
    // @ts-expect-error billTotalCents not yet on TaxSection props — RED phase
    render(<TaxSection taxCents={0} taxSplitMode="proportional" billTotalCents={BILL_TOTAL} dispatch={dispatch} />)
    expect(screen.getByRole('radio', { name: '$' })).toHaveAttribute('aria-checked', 'true')
  })

  it('dollar mode: blur dispatches SET_TAX_CENTS via parseDollarsToCents (unchanged)', async () => {
    const dispatch = vi.fn()
    // @ts-expect-error billTotalCents not yet on TaxSection props — RED phase
    render(<TaxSection taxCents={0} taxSplitMode="proportional" billTotalCents={BILL_TOTAL} dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('0.00')
    await userEvent.type(input, '8.50')
    await userEvent.tab()
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TAX_CENTS', taxCents: 850 })
  })

  it('% mode: blur dispatches SET_TAX_CENTS = Math.round(percent * billTotalCents / 100)', async () => {
    const dispatch = vi.fn()
    // @ts-expect-error billTotalCents not yet on TaxSection props — RED phase
    render(<TaxSection taxCents={0} taxSplitMode="proportional" billTotalCents={BILL_TOTAL} dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('radio', { name: '%' }))
    const input = screen.getByPlaceholderText('0')
    await userEvent.type(input, '8.5')
    await userEvent.tab()
    // 8.5% of $100.00 = Math.round(8.5 * 10000 / 100) = Math.round(850) = 850
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TAX_CENTS', taxCents: 850 })
  })

  it('% mode: dispatched taxCents is an integer (no float dispatch)', async () => {
    const dispatch = vi.fn()
    // @ts-expect-error billTotalCents not yet on TaxSection props — RED phase
    render(<TaxSection taxCents={0} taxSplitMode="proportional" billTotalCents={BILL_TOTAL} dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('radio', { name: '%' }))
    const input = screen.getByPlaceholderText('0')
    await userEvent.type(input, '8.5')
    await userEvent.tab()
    const call = dispatch.mock.calls.find(c => c[0].type === 'SET_TAX_CENTS')
    expect(call).toBeDefined()
    expect(Number.isInteger(call![0].taxCents)).toBe(true)
  })

  it('switching $ → % clears display and dispatches SET_TAX_CENTS: 0', async () => {
    const dispatch = vi.fn()
    // @ts-expect-error billTotalCents not yet on TaxSection props — RED phase
    render(<TaxSection taxCents={0} taxSplitMode="proportional" billTotalCents={BILL_TOTAL} dispatch={dispatch} />)
    const dollarInput = screen.getByPlaceholderText('0.00')
    await userEvent.type(dollarInput, '8.50')
    await userEvent.click(screen.getByRole('radio', { name: '%' }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TAX_CENTS', taxCents: 0 })
  })

  it('% mode: NaN/empty input falls back to 0 on blur', async () => {
    const dispatch = vi.fn()
    // @ts-expect-error billTotalCents not yet on TaxSection props — RED phase
    render(<TaxSection taxCents={0} taxSplitMode="proportional" billTotalCents={BILL_TOTAL} dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('radio', { name: '%' }))
    const input = screen.getByPlaceholderText('0')
    await userEvent.type(input, 'abc')
    await userEvent.tab()
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TAX_CENTS', taxCents: 0 })
  })

  it('% mode: percent clamped to [0, 100] — "150" dispatches 100% of billTotalCents', async () => {
    const dispatch = vi.fn()
    // @ts-expect-error billTotalCents not yet on TaxSection props — RED phase
    render(<TaxSection taxCents={0} taxSplitMode="proportional" billTotalCents={BILL_TOTAL} dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('radio', { name: '%' }))
    const input = screen.getByPlaceholderText('0')
    await userEvent.type(input, '150')
    await userEvent.tab()
    // Clamped to 100%: Math.round(100 * 10000 / 100) = 10000
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TAX_CENTS', taxCents: 10000 })
  })
})
