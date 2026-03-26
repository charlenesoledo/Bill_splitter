// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TipSection from '@/components/TipSection'
import type { TipSplitMode } from '@/engine/types'

describe('TipSection (TIP-01 — tip preset)', () => {
  it('renders the section heading "Tip"', () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={15} tipSplitMode="equal" dispatch={dispatch} />)
    expect(screen.getByText('Tip')).toBeInTheDocument()
  })

  it('renders three preset buttons: 15%, 18%, 20%', () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={15} tipSplitMode="equal" dispatch={dispatch} />)
    expect(screen.getByRole('radio', { name: '15%' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '18%' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '20%' })).toBeInTheDocument()
  })

  it('dispatches SET_TIP_PERCENT with 18 when 18% is selected', async () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={15} tipSplitMode="equal" dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('radio', { name: '18%' }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TIP_PERCENT', tipPercent: 18 })
  })

  it('dispatches SET_TIP_PERCENT with 20 when 20% is selected', async () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={15} tipSplitMode="equal" dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('radio', { name: '20%' }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TIP_PERCENT', tipPercent: 20 })
  })
})

describe('TipSection (TIP-02/03 — split mode)', () => {
  it('renders Equal and Proportional split mode options', () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={15} tipSplitMode="equal" dispatch={dispatch} />)
    expect(screen.getByRole('radio', { name: /equal/i })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /proportional/i })).toBeInTheDocument()
  })

  it('dispatches SET_TIP_SPLIT_MODE with "proportional" when Proportional selected', async () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={15} tipSplitMode="equal" dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('radio', { name: /proportional/i }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TIP_SPLIT_MODE', mode: 'proportional' })
  })

  it('dispatches SET_TIP_SPLIT_MODE with "equal" when Equal selected', async () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={15} tipSplitMode="proportional" dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('radio', { name: /equal/i }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TIP_SPLIT_MODE', mode: 'equal' })
  })
})

describe('TipSection (TIP-04 — custom tip %)', () => {
  it('renders a text input with placeholder "0"', () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={0} tipSplitMode="equal" dispatch={dispatch} />)
    expect(screen.getByPlaceholderText('0')).toBeInTheDocument()
  })

  it('renders a label "Custom %"', () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={0} tipSplitMode="equal" dispatch={dispatch} />)
    expect(screen.getByText('Custom %')).toBeInTheDocument()
  })

  it('renders static "%" text adjacent to the input', () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={0} tipSplitMode="equal" dispatch={dispatch} />)
    // The % suffix span — use getAllByText in case label also contains %
    const percentTexts = screen.getAllByText('%')
    expect(percentTexts.length).toBeGreaterThanOrEqual(1)
  })

  it('typing "25" and blurring dispatches SET_TIP_PERCENT with tipPercent 25', async () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={0} tipSplitMode="equal" dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('0')
    await userEvent.type(input, '25')
    await userEvent.tab() // triggers blur
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TIP_PERCENT', tipPercent: 25 })
  })

  it('typing "18.5" and blurring dispatches SET_TIP_PERCENT with tipPercent 18.5', async () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={0} tipSplitMode="equal" dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('0')
    await userEvent.type(input, '18.5')
    await userEvent.tab()
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TIP_PERCENT', tipPercent: 18.5 })
  })

  it('typing "abc" and blurring dispatches SET_TIP_PERCENT with tipPercent 0 (NaN fallback)', async () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={0} tipSplitMode="equal" dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('0')
    await userEvent.type(input, 'abc')
    await userEvent.tab()
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TIP_PERCENT', tipPercent: 0 })
  })

  it('typing "150" and blurring dispatches SET_TIP_PERCENT with tipPercent 100 (upper clamp)', async () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={0} tipSplitMode="equal" dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('0')
    await userEvent.type(input, '150')
    await userEvent.tab()
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TIP_PERCENT', tipPercent: 100 })
  })

  it('typing "-5" and blurring dispatches SET_TIP_PERCENT with tipPercent 0 (lower clamp)', async () => {
    const dispatch = vi.fn()
    render(<TipSection tipPercent={0} tipSplitMode="equal" dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('0')
    await userEvent.type(input, '-5')
    await userEvent.tab()
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TIP_PERCENT', tipPercent: 0 })
  })

  it('clicking preset 18% when custom field has typed value dispatches 18 and clears custom field', async () => {
    const dispatch = vi.fn()
    const { rerender } = render(<TipSection tipPercent={0} tipSplitMode="equal" dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('0')
    await userEvent.type(input, '25')
    // Simulate clicking a preset
    await userEvent.click(screen.getByRole('radio', { name: '18%' }))
    // Preset click dispatches SET_TIP_PERCENT with 18
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TIP_PERCENT', tipPercent: 18 })
    // After rerender with tipPercent=18, custom field should be empty
    rerender(<TipSection tipPercent={18} tipSplitMode="equal" dispatch={dispatch} />)
    expect(input).toHaveValue('')
  })
})
