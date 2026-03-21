import { describe, it, expect } from 'vitest'
import { calculateBill } from './calculate'
import type { BillInput } from './types'
import { billReducer } from '@/App'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeInput(overrides: Partial<BillInput> = {}): BillInput {
  return {
    people: [],
    items: [],
    tipPercent: 0,
    tipSplitMode: 'equal',
    taxCents: 0,
    taxSplitMode: 'equal',
    ...overrides,
  }
}

// ─── SC-2: Correct per-person totals ──────────────────────────────────────────

describe('calculateBill — per-person totals (SC-2)', () => {
  it('single person, single assigned item, no tip, no tax', () => {
    const result = calculateBill(makeInput({
      people: [{ id: 'a', name: 'Alice' }],
      items: [{ id: '1', name: 'Burger', priceCents: 1200, assignedTo: 'a' }],
    }))
    expect(result.perPerson).toHaveLength(1)
    expect(result.perPerson[0].subtotalCents).toBe(1200)
    expect(result.perPerson[0].totalCents).toBe(1200)
    expect(result.grandTotalCents).toBe(1200)
  })

  it('two people, each with one assigned item, no tip, no tax', () => {
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
      ],
      items: [
        { id: '1', name: 'Burger', priceCents: 1200, assignedTo: 'a' },
        { id: '2', name: 'Salad', priceCents: 900, assignedTo: 'b' },
      ],
    }))
    const alice = result.perPerson.find(p => p.personId === 'a')!
    const bob = result.perPerson.find(p => p.personId === 'b')!
    expect(alice.subtotalCents).toBe(1200)
    expect(alice.totalCents).toBe(1200)
    expect(bob.subtotalCents).toBe(900)
    expect(bob.totalCents).toBe(900)
    expect(result.grandTotalCents).toBe(2100)
  })

  it('one shared item, two people — each gets half', () => {
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
      ],
      items: [{ id: '1', name: 'Appetizer', priceCents: 1000, assignedTo: 'shared' }],
    }))
    const alice = result.perPerson.find(p => p.personId === 'a')!
    const bob = result.perPerson.find(p => p.personId === 'b')!
    expect(alice.subtotalCents).toBe(500)
    expect(bob.subtotalCents).toBe(500)
    expect(result.grandTotalCents).toBe(1000)
  })
})

// ─── SC-3: Rounding invariant ─────────────────────────────────────────────────

describe('calculateBill — rounding invariant (SC-3)', () => {
  it('three people, shared item of 1000 cents — sum equals grandTotal', () => {
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
        { id: 'c', name: 'Carol' },
      ],
      items: [{ id: '1', name: 'App', priceCents: 1000, assignedTo: 'shared' }],
    }))
    const sum = result.perPerson.reduce((acc, p) => acc + p.totalCents, 0)
    expect(sum).toBe(result.grandTotalCents)
    expect(result.grandTotalCents).toBe(1000)
  })

  it('three people, unequal subtotals, proportional tip — sum equals grandTotal', () => {
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
        { id: 'c', name: 'Carol' },
      ],
      items: [
        { id: '1', name: 'Steak', priceCents: 3200, assignedTo: 'a' },
        { id: '2', name: 'Pasta', priceCents: 1800, assignedTo: 'b' },
        { id: '3', name: 'Salad', priceCents: 1000, assignedTo: 'c' },
      ],
      tipPercent: 18,
      tipSplitMode: 'proportional',
    }))
    const sum = result.perPerson.reduce((acc, p) => acc + p.totalCents, 0)
    expect(sum).toBe(result.grandTotalCents)
  })
})

// ─── SC-4: Proportional tip/tax, no NaN ───────────────────────────────────────

describe('calculateBill — proportional tip/tax, NaN guard (SC-4)', () => {
  it('three people, equal subtotals, proportional tip — identical shares, no NaN', () => {
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
        { id: 'c', name: 'Carol' },
      ],
      items: [
        { id: '1', name: 'Item', priceCents: 1000, assignedTo: 'a' },
        { id: '2', name: 'Item', priceCents: 1000, assignedTo: 'b' },
        { id: '3', name: 'Item', priceCents: 1000, assignedTo: 'c' },
      ],
      tipPercent: 20,
      tipSplitMode: 'proportional',
    }))
    result.perPerson.forEach(p => {
      expect(p.tipCents).not.toBeNaN()
      expect(p.totalCents).not.toBeNaN()
    })
    // With equal subtotals and proportional tip, all tip shares must be equal
    const tipShares = result.perPerson.map(p => p.tipCents)
    expect(tipShares[0]).toBe(tipShares[1])
    expect(tipShares[1]).toBe(tipShares[2])
  })

  it('all items zero-price, proportional tip — no NaN in any total', () => {
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
      ],
      items: [{ id: '1', name: 'Free', priceCents: 0, assignedTo: 'a' }],
      tipPercent: 20,
      tipSplitMode: 'proportional',
      taxCents: 100,
      taxSplitMode: 'proportional',
    }))
    result.perPerson.forEach(p => {
      expect(p.subtotalCents).not.toBeNaN()
      expect(p.tipCents).not.toBeNaN()
      expect(p.taxCents).not.toBeNaN()
      expect(p.totalCents).not.toBeNaN()
    })
  })

  it('all items zero-price, proportional tax — no NaN, sum equals grandTotal', () => {
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
      ],
      items: [{ id: '1', name: 'Free', priceCents: 0, assignedTo: 'shared' }],
      taxCents: 300,
      taxSplitMode: 'proportional',
    }))
    result.perPerson.forEach(p => {
      expect(p.taxCents).not.toBeNaN()
      expect(p.totalCents).not.toBeNaN()
    })
    const sum = result.perPerson.reduce((acc, p) => acc + p.totalCents, 0)
    expect(sum).toBe(result.grandTotalCents)
  })
})

// ─── SC-5: Edge cases ─────────────────────────────────────────────────────────

describe('calculateBill — edge cases (SC-5)', () => {
  it('single person, assigned + shared item + tip + tax', () => {
    // With one person, "shared" and "assigned" should both go to the same person
    const result = calculateBill(makeInput({
      people: [{ id: 'a', name: 'Alice' }],
      items: [
        { id: '1', name: 'Steak', priceCents: 2000, assignedTo: 'a' },
        { id: '2', name: 'App', priceCents: 800, assignedTo: 'shared' },
      ],
      tipPercent: 15,
      tipSplitMode: 'proportional',
      taxCents: 250,
      taxSplitMode: 'proportional',
    }))
    expect(result.perPerson).toHaveLength(1)
    // subtotal = 2000 + 800 = 2800
    expect(result.perPerson[0].subtotalCents).toBe(2800)
    // tip = floor(2800 * 15 / 100) = 420
    expect(result.billTotalCents).toBe(2800)
    expect(result.tipTotalCents).toBe(420)
    expect(result.taxTotalCents).toBe(250)
    expect(result.grandTotalCents).toBe(2800 + 420 + 250)
    expect(result.perPerson[0].totalCents).toBe(result.grandTotalCents)
  })

  it('all items shared, two people — equal split, rounding invariant holds', () => {
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
      ],
      items: [
        { id: '1', name: 'Pizza', priceCents: 1999, assignedTo: 'shared' },
        { id: '2', name: 'Drinks', priceCents: 600, assignedTo: 'shared' },
      ],
    }))
    const sum = result.perPerson.reduce((acc, p) => acc + p.totalCents, 0)
    expect(sum).toBe(result.grandTotalCents)
    expect(result.grandTotalCents).toBe(2599)
  })

  it('zero-price item, no tip/tax — person total is 0, no NaN', () => {
    const result = calculateBill(makeInput({
      people: [{ id: 'a', name: 'Alice' }],
      items: [{ id: '1', name: 'Comp', priceCents: 0, assignedTo: 'a' }],
    }))
    expect(result.perPerson[0].totalCents).toBe(0)
    expect(result.perPerson[0].totalCents).not.toBeNaN()
    expect(result.grandTotalCents).toBe(0)
  })

  it('two people, equal subtotals, proportional tip — each gets exactly half of tip', () => {
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
      ],
      items: [
        { id: '1', name: 'Item', priceCents: 1000, assignedTo: 'a' },
        { id: '2', name: 'Item', priceCents: 1000, assignedTo: 'b' },
      ],
      tipPercent: 20,
      tipSplitMode: 'proportional',
    }))
    // tipTotal = 1000+1000 = 2000, 20% = 400 cents
    expect(result.tipTotalCents).toBe(400)
    const alice = result.perPerson.find(p => p.personId === 'a')!
    const bob = result.perPerson.find(p => p.personId === 'b')!
    // Equal subtotals → equal proportional tip
    expect(alice.tipCents).toBe(200)
    expect(bob.tipCents).toBe(200)
    const sum = result.perPerson.reduce((acc, p) => acc + p.totalCents, 0)
    expect(sum).toBe(result.grandTotalCents)
  })
})

// ─── SUMM-03: roundingNote ────────────────────────────────────────────────────

describe('calculateBill — roundingNote (SUMM-03)', () => {
  it('returns roundingNote: null when tip divides evenly (2 people, 100 cent tip)', () => {
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
      ],
      items: [
        { id: '1', name: 'Item', priceCents: 1000, assignedTo: 'a' },
      ],
      tipPercent: 0,
      tipSplitMode: 'equal',
      taxCents: 100,
      taxSplitMode: 'equal',
    }))
    // 100 cents split 2 ways = 50 each, no remainder
    expect(result.roundingNote).toBeNull()
  })

  it('returns roundingNote naming Alice when equal tip has 1-cent remainder (2 people, 101 cent tip)', () => {
    // 101 cents split equally among 2 people: Alice gets 51, Bob gets 50
    // tipTotalCents = Math.round(2000 * X / 100) — use taxCents directly
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
      ],
      items: [
        { id: '1', name: 'Item', priceCents: 1000, assignedTo: 'a' },
      ],
      tipPercent: 0,
      tipSplitMode: 'equal',
      taxCents: 101,
      taxSplitMode: 'equal',
    }))
    // 101 cents equal split: floor=50, remainder=1, index 0 (Alice) absorbs
    expect(result.roundingNote).toBe('Rounding: Alice +$0.01')
  })

  it('returns roundingNote: null when no tip and no tax', () => {
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
      ],
      items: [
        { id: '1', name: 'Item', priceCents: 1000, assignedTo: 'a' },
      ],
    }))
    expect(result.roundingNote).toBeNull()
  })

  it('does NOT generate roundingNote from shared-item distribution (only tip/tax)', () => {
    // $1.00 item shared among 3 people: 34/33/33 — a remainder exists in item distribution
    // but roundingNote must be null because tip=0, tax=0
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
        { id: 'c', name: 'Carol' },
      ],
      items: [{ id: '1', name: 'App', priceCents: 100, assignedTo: 'shared' }],
      tipPercent: 0,
      taxCents: 0,
    }))
    // Item split produces rounding but roundingNote only covers tip/tax distributions
    expect(result.roundingNote).toBeNull()
  })

  it('returns roundingNote naming first absorber when equal tax has 1-cent remainder (3 people, 100 cent tax)', () => {
    // 100 cents among 3: floor=33, remainder=1, index 0 (Alice) absorbs
    const result = calculateBill(makeInput({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
        { id: 'c', name: 'Carol' },
      ],
      items: [{ id: '1', name: 'Item', priceCents: 1000, assignedTo: 'a' }],
      taxCents: 100,
      taxSplitMode: 'equal',
    }))
    expect(result.roundingNote).toBe('Rounding: Alice +$0.01')
  })
})

// ─── ITEM-04: REMOVE_ITEM reducer ─────────────────────────────────────────────

describe('billReducer — REMOVE_ITEM (ITEM-04)', () => {
  const baseState: BillInput = {
    people: [{ id: 'p1', name: 'Alice' }, { id: 'p2', name: 'Bob' }],
    items: [
      { id: 'i1', name: 'Pizza', priceCents: 1200, assignedTo: 'p1' },
      { id: 'i2', name: 'Salad', priceCents: 900, assignedTo: 'shared' },
    ],
    tipPercent: 0,
    tipSplitMode: 'equal',
    taxCents: 0,
    taxSplitMode: 'equal',
  }

  it('removes the item with matching id', () => {
    // @ts-expect-error REMOVE_ITEM not yet in BillAction union — RED state
    const next = billReducer(baseState, { type: 'REMOVE_ITEM', id: 'i1' })
    expect(next.items).toHaveLength(1)
    expect(next.items.find(i => i.id === 'i1')).toBeUndefined()
  })

  it('keeps all other items intact', () => {
    // @ts-expect-error REMOVE_ITEM not yet in BillAction union — RED state
    const next = billReducer(baseState, { type: 'REMOVE_ITEM', id: 'i1' })
    expect(next.items.find(i => i.id === 'i2')).toBeDefined()
  })

  it('does not affect people', () => {
    // @ts-expect-error REMOVE_ITEM not yet in BillAction union — RED state
    const next = billReducer(baseState, { type: 'REMOVE_ITEM', id: 'i1' })
    expect(next.people).toHaveLength(2)
  })
})

// ─── PEOP-02: REMOVE_PERSON reducer ───────────────────────────────────────────

describe('billReducer — REMOVE_PERSON (PEOP-02)', () => {
  const baseState: BillInput = {
    people: [{ id: 'p1', name: 'Alice' }, { id: 'p2', name: 'Bob' }],
    items: [
      { id: 'i1', name: 'Pizza', priceCents: 1200, assignedTo: 'p1' },
      { id: 'i2', name: 'Salad', priceCents: 900, assignedTo: 'shared' },
      { id: 'i3', name: 'Burger', priceCents: 1000, assignedTo: 'p2' },
    ],
    tipPercent: 0,
    tipSplitMode: 'equal',
    taxCents: 0,
    taxSplitMode: 'equal',
  }

  it('removes the person with matching id from people', () => {
    // @ts-expect-error REMOVE_PERSON not yet in BillAction union — RED state
    const next = billReducer(baseState, { type: 'REMOVE_PERSON', id: 'p1' })
    expect(next.people).toHaveLength(1)
    expect(next.people.find(p => p.id === 'p1')).toBeUndefined()
  })

  it('reassigns orphaned items to shared (not dropped)', () => {
    // @ts-expect-error REMOVE_PERSON not yet in BillAction union — RED state
    const next = billReducer(baseState, { type: 'REMOVE_PERSON', id: 'p1' })
    expect(next.items).toHaveLength(3)
    expect(next.items.find(i => i.id === 'i1')!.assignedTo).toBe('shared')
  })

  it('leaves items assigned to other people unchanged', () => {
    // @ts-expect-error REMOVE_PERSON not yet in BillAction union — RED state
    const next = billReducer(baseState, { type: 'REMOVE_PERSON', id: 'p1' })
    expect(next.items.find(i => i.id === 'i3')!.assignedTo).toBe('p2')
  })

  it('leaves items already assigned to shared unchanged', () => {
    // @ts-expect-error REMOVE_PERSON not yet in BillAction union — RED state
    const next = billReducer(baseState, { type: 'REMOVE_PERSON', id: 'p1' })
    expect(next.items.find(i => i.id === 'i2')!.assignedTo).toBe('shared')
  })

  it('post-removal: calculateBill produces no NaN in any perPerson total', () => {
    // @ts-expect-error REMOVE_PERSON not yet in BillAction union — RED state
    const next = billReducer(baseState, { type: 'REMOVE_PERSON', id: 'p1' })
    const result = calculateBill(next)
    result.perPerson.forEach(p => {
      expect(p.subtotalCents).not.toBeNaN()
      expect(p.tipCents).not.toBeNaN()
      expect(p.taxCents).not.toBeNaN()
      expect(p.totalCents).not.toBeNaN()
    })
  })

  it('post-removal: sum of perPerson totals equals grandTotalCents', () => {
    // @ts-expect-error REMOVE_PERSON not yet in BillAction union — RED state
    const next = billReducer(baseState, { type: 'REMOVE_PERSON', id: 'p1' })
    const result = calculateBill(next)
    const sum = result.perPerson.reduce((acc, p) => acc + p.totalCents, 0)
    expect(sum).toBe(result.grandTotalCents)
  })
})
