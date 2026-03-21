// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PeopleSection from '@/components/PeopleSection'
import type { Person } from '@/engine/types'

describe('PeopleSection (PEOP-01)', () => {
  it('renders the section heading "People"', () => {
    const dispatch = vi.fn()
    render(<PeopleSection people={[]} dispatch={dispatch} />)
    expect(screen.getByText('People')).toBeInTheDocument()
  })

  it('shows the name input with placeholder "Name"', () => {
    const dispatch = vi.fn()
    render(<PeopleSection people={[]} dispatch={dispatch} />)
    expect(screen.getByPlaceholderText('Name')).toBeInTheDocument()
  })

  it('dispatches ADD_PERSON when form is submitted with a name', async () => {
    const dispatch = vi.fn()
    render(<PeopleSection people={[]} dispatch={dispatch} />)
    await userEvent.type(screen.getByPlaceholderText('Name'), 'Alice')
    await userEvent.click(screen.getByRole('button', { name: /add person/i }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'ADD_PERSON', name: 'Alice' })
  })

  it('clears the input after successful submit', async () => {
    const dispatch = vi.fn()
    render(<PeopleSection people={[]} dispatch={dispatch} />)
    const input = screen.getByPlaceholderText('Name')
    await userEvent.type(input, 'Bob')
    await userEvent.click(screen.getByRole('button', { name: /add person/i }))
    expect(input).toHaveValue('')
  })

  it('does not dispatch when name is empty', async () => {
    const dispatch = vi.fn()
    render(<PeopleSection people={[]} dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('button', { name: /add person/i }))
    expect(dispatch).not.toHaveBeenCalled()
  })

  it('renders person badges for existing people', () => {
    const dispatch = vi.fn()
    const people: Person[] = [
      { id: 'p1', name: 'Alice' },
      { id: 'p2', name: 'Bob' },
    ]
    render(<PeopleSection people={people} dispatch={dispatch} />)
    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('Bob')).toBeInTheDocument()
  })
})

describe('PeopleSection (PEOP-02 — remove person)', () => {
  it('renders a remove button for each person badge', () => {
    const dispatch = vi.fn()
    const people: Person[] = [
      { id: 'p1', name: 'Alice' },
      { id: 'p2', name: 'Bob' },
    ]
    render(<PeopleSection people={people} dispatch={dispatch} />)
    expect(screen.getByRole('button', { name: /remove alice/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /remove bob/i })).toBeInTheDocument()
  })

  it('dispatches REMOVE_PERSON with correct id when remove button clicked', async () => {
    const dispatch = vi.fn()
    const people: Person[] = [{ id: 'p1', name: 'Alice' }]
    render(<PeopleSection people={people} dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('button', { name: /remove alice/i }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'REMOVE_PERSON', id: 'p1' })
  })

  it('does not dispatch ADD_PERSON when remove button clicked', async () => {
    const dispatch = vi.fn()
    const people: Person[] = [{ id: 'p1', name: 'Alice' }]
    render(<PeopleSection people={people} dispatch={dispatch} />)
    await userEvent.click(screen.getByRole('button', { name: /remove alice/i }))
    expect(dispatch).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'ADD_PERSON' }))
  })
})
