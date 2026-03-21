import { useState, useRef } from 'react'
import type { Dispatch } from 'react'
import type { BillItem, Person } from '@/engine/types'
import type { BillAction } from '@/App'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { parseDollarsToCents } from '@/lib/parseDollarsToCents'
import { X } from 'lucide-react'

interface ItemsSectionProps {
  people: Person[]
  items: BillItem[]
  dispatch: Dispatch<BillAction>
}

export default function ItemsSection({ people, items, dispatch }: ItemsSectionProps) {
  const [itemName, setItemName] = useState('')
  const [priceDisplay, setPriceDisplay] = useState('')
  const [assignedTo, setAssignedTo] = useState<string>('shared')
  // Store parsed cents in ref — updated on blur, read on submit
  const priceCentsRef = useRef<number>(0)

  const noPeople = people.length === 0

  function handlePriceBlur() {
    priceCentsRef.current = parseDollarsToCents(priceDisplay)
  }

  function handlePriceFocus(e: React.FocusEvent<HTMLInputElement>) {
    // Android Chrome keyboard overlap: scroll input into view after keyboard animates
    setTimeout(() => e.target.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 300)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedName = itemName.trim()
    if (!trimmedName || noPeople) return
    // Parse cents again in case user didn't blur before submitting
    const cents = parseDollarsToCents(priceDisplay)
    dispatch({
      type: 'ADD_ITEM',
      item: {
        name: trimmedName,
        priceCents: cents,
        assignedTo,
      },
    })
    setItemName('')
    setPriceDisplay('')
    priceCentsRef.current = 0
    setAssignedTo('shared')
  }

  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">Items</h2>

      {noPeople && (
        <p className="text-sm text-muted-foreground mb-4">
          Add at least one person before adding items
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-3 mb-4">
        <div className="flex gap-2">
          <Input
            type="text"
            inputMode="text"
            autoComplete="off"
            placeholder="Item name"
            value={itemName}
            onChange={e => setItemName(e.target.value)}
            className="flex-1 h-11"
            disabled={noPeople}
          />
          <Input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={priceDisplay}
            onChange={e => setPriceDisplay(e.target.value)}
            onBlur={handlePriceBlur}
            onFocus={handlePriceFocus}
            className="w-28 h-11"
            disabled={noPeople}
          />
        </div>

        <div>
          <Label htmlFor="assign-select" className="text-sm mb-1 block">
            Assign to
          </Label>
          <select
            id="assign-select"
            value={assignedTo}
            onChange={e => setAssignedTo(e.target.value)}
            disabled={noPeople}
            className="w-full h-11 rounded-md border border-border bg-background px-3 text-base"
          >
            <option value="shared">Shared</option>
            {people.map(p => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit" className="w-full" disabled={noPeople}>
          Add Item
        </Button>
      </form>

      {!noPeople && items.length === 0 && (
        <p className="text-sm text-muted-foreground">Add an item above to get started</p>
      )}

      {items.length > 0 && (
        <ul className="text-sm space-y-1">
          {items.map(item => {
            const assignedLabel =
              item.assignedTo === 'shared'
                ? 'Shared'
                : people.find(p => p.id === item.assignedTo)?.name ?? 'Unknown'
            const dollars = (item.priceCents / 100).toFixed(2)
            return (
              <li key={item.id} className="flex items-center justify-between text-foreground">
                <span>{item.name} — ${dollars} ({assignedLabel})</span>
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => dispatch({ type: 'REMOVE_ITEM', id: item.id })}
                  className="text-muted-foreground hover:text-foreground ml-2 shrink-0"
                >
                  <X size={14} />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
