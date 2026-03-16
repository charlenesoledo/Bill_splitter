// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ItemsSection from '@/components/ItemsSection'
import type { Person, BillItem } from '@/engine/types'

const people: Person[] = [
  { id: 'p1', name: 'Alice' },
  { id: 'p2', name: 'Bob' },
]

describe('ItemsSection (ITEM-01)', () => {
  it('renders the section heading "Items"', () => {
    const dispatch = vi.fn()
    render(<ItemsSection people={people} items={[]} dispatch={dispatch} />)
    expect(screen.getByText('Items')).toBeInTheDocument()
  })

  it('shows item name input with placeholder "Item name"', () => {
    const dispatch = vi.fn()
    render(<ItemsSection people={people} items={[]} dispatch={dispatch} />)
    expect(screen.getByPlaceholderText('Item name')).toBeInTheDocument()
  })

  it('shows price input with placeholder "0.00"', () => {
    const dispatch = vi.fn()
    render(<ItemsSection people={people} items={[]} dispatch={dispatch} />)
    expect(screen.getByPlaceholderText('0.00')).toBeInTheDocument()
  })

  it('dispatches ADD_ITEM when form is submitted', async () => {
    const dispatch = vi.fn()
    render(<ItemsSection people={people} items={[]} dispatch={dispatch} />)
    await userEvent.type(screen.getByPlaceholderText('Item name'), 'Pizza')
    const priceInput = screen.getByPlaceholderText('0.00')
    await userEvent.type(priceInput, '12.99')
    await userEvent.tab() // trigger blur → parseDollarsToCents
    await userEvent.click(screen.getByRole('button', { name: /add item/i }))
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'ADD_ITEM' })
    )
  })
})

describe('ItemsSection (ITEM-02 — assign to person)', () => {
  it('renders person options in the assignment select', () => {
    const dispatch = vi.fn()
    render(<ItemsSection people={people} items={[]} dispatch={dispatch} />)
    expect(screen.getByDisplayValue('Shared')).toBeInTheDocument()
    // people appear as options
    expect(screen.getByRole('option', { name: 'Alice' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Bob' })).toBeInTheDocument()
  })

  it('dispatches ADD_ITEM with assignedTo set to person id when person selected', async () => {
    const dispatch = vi.fn()
    render(<ItemsSection people={people} items={[]} dispatch={dispatch} />)
    await userEvent.type(screen.getByPlaceholderText('Item name'), 'Salad')
    await userEvent.selectOptions(screen.getByRole('combobox'), 'p1')
    await userEvent.click(screen.getByRole('button', { name: /add item/i }))
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'ADD_ITEM', item: expect.objectContaining({ assignedTo: 'p1' }) })
    )
  })
})

describe('ItemsSection (ITEM-03 — shared)', () => {
  it('defaults assignment select to "Shared"', () => {
    const dispatch = vi.fn()
    render(<ItemsSection people={people} items={[]} dispatch={dispatch} />)
    expect(screen.getByDisplayValue('Shared')).toBeInTheDocument()
  })

  it('dispatches ADD_ITEM with assignedTo="shared" when Shared option selected', async () => {
    const dispatch = vi.fn()
    render(<ItemsSection people={people} items={[]} dispatch={dispatch} />)
    await userEvent.type(screen.getByPlaceholderText('Item name'), 'Bread')
    await userEvent.selectOptions(screen.getByRole('combobox'), 'shared')
    await userEvent.click(screen.getByRole('button', { name: /add item/i }))
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'ADD_ITEM', item: expect.objectContaining({ assignedTo: 'shared' }) })
    )
  })

  it('disables Add Item button when people list is empty', () => {
    const dispatch = vi.fn()
    render(<ItemsSection people={[]} items={[]} dispatch={dispatch} />)
    expect(screen.getByRole('button', { name: /add item/i })).toBeDisabled()
  })
})
