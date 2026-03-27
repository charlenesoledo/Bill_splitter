import { useReducer, useMemo } from 'react'
import type { BillInput, BillItem, TipSplitMode, TaxSplitMode } from '@/engine/types'
import { calculateBill } from '@/engine/calculate'
import PeopleSection from '@/components/PeopleSection'
import ItemsSection from '@/components/ItemsSection'
import TipSection from '@/components/TipSection'
import TaxSection from '@/components/TaxSection'
import SummarySection from '@/components/SummarySection'

// ─── Action type (exported — section components use this for dispatch typing) ─
export type BillAction =
  | { type: 'ADD_PERSON'; name: string }
  | { type: 'ADD_ITEM'; item: Omit<BillItem, 'id'> }
  | { type: 'REMOVE_ITEM'; id: string }
  | { type: 'REMOVE_PERSON'; id: string }
  | { type: 'SET_TIP_PERCENT'; tipPercent: number }
  | { type: 'SET_TIP_SPLIT_MODE'; mode: TipSplitMode }
  | { type: 'SET_TAX_CENTS'; taxCents: number }
  | { type: 'SET_TAX_SPLIT_MODE'; mode: TaxSplitMode }

// ─── Initial state ────────────────────────────────────────────────────────────
const initialState: BillInput = {
  people: [],
  items: [],
  tipPercent: 0,
  tipSplitMode: 'equal',
  taxCents: 0,
  taxSplitMode: 'proportional',
}

// ─── Reducer ──────────────────────────────────────────────────────────────────
export function billReducer(state: BillInput, action: BillAction): BillInput {
  switch (action.type) {
    case 'ADD_PERSON': {
      const id = crypto.randomUUID()
      return { ...state, people: [...state.people, { id, name: action.name }] }
    }
    case 'ADD_ITEM': {
      const id = crypto.randomUUID()
      return { ...state, items: [...state.items, { id, ...action.item }] }
    }
    case 'SET_TIP_PERCENT':
      return { ...state, tipPercent: action.tipPercent }
    case 'SET_TIP_SPLIT_MODE':
      return { ...state, tipSplitMode: action.mode }
    case 'SET_TAX_CENTS':
      return { ...state, taxCents: action.taxCents }
    case 'SET_TAX_SPLIT_MODE':
      return { ...state, taxSplitMode: action.mode }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(item => item.id !== action.id) }
    case 'REMOVE_PERSON': {
      const remainingItems = state.items.map(item =>
        item.assignedTo === action.id
          ? { ...item, assignedTo: 'shared' as const }
          : item
      )
      return {
        ...state,
        people: state.people.filter(p => p.id !== action.id),
        items: remainingItems,
      }
    }
    default:
      return state
  }
}

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [billInput, dispatch] = useReducer(billReducer, initialState)

  // Derived independently so it works even when calculateBill returns null (no people yet)
  const billTotalCents = useMemo(
    () => billInput.items.reduce((sum, item) => sum + item.priceCents, 0),
    [billInput.items]
  )

  // calculateBill only when people exist — avoids divide-by-zero in proportional splits
  const result = useMemo(
    () => (billInput.people.length > 0 ? calculateBill(billInput) : null),
    [billInput]
  )

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-semibold mb-8">Bill Splitter</h1>

      <div className="space-y-8">
        <PeopleSection people={billInput.people} dispatch={dispatch} />

        <ItemsSection people={billInput.people} items={billInput.items} dispatch={dispatch} />

        <TipSection tipPercent={billInput.tipPercent} tipSplitMode={billInput.tipSplitMode} dispatch={dispatch} />

        <TaxSection taxCents={billInput.taxCents} taxSplitMode={billInput.taxSplitMode} billTotalCents={billTotalCents} dispatch={dispatch} />

        <SummarySection result={result} />
      </div>
    </div>
  )
}
