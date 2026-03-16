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
