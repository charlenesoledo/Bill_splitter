import { useReducer, useMemo } from 'react'
import type { BillInput, BillItem, TipSplitMode, TaxSplitMode } from '@/engine/types'
import { calculateBill } from '@/engine/calculate'

// ─── Action type (exported — section components use this for dispatch typing) ─
export type BillAction =
  | { type: 'ADD_PERSON'; name: string }
  | { type: 'ADD_ITEM'; item: Omit<BillItem, 'id'> }
  | { type: 'SET_TIP_PERCENT'; tipPercent: number }
  | { type: 'SET_TIP_SPLIT_MODE'; mode: TipSplitMode }
  | { type: 'SET_TAX_CENTS'; taxCents: number }
  | { type: 'SET_TAX_SPLIT_MODE'; mode: TaxSplitMode }

// ─── Initial state ────────────────────────────────────────────────────────────
const initialState: BillInput = {
  people: [],
  items: [],
  tipPercent: 15,
  tipSplitMode: 'equal',
  taxCents: 0,
  taxSplitMode: 'proportional',
}

// ─── Reducer ──────────────────────────────────────────────────────────────────
function billReducer(state: BillInput, action: BillAction): BillInput {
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
    default:
      return state
  }
}

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [billInput, dispatch] = useReducer(billReducer, initialState)
  void dispatch // dispatch is passed to section components in Wave 3

  // calculateBill only when people exist — avoids divide-by-zero in proportional splits
  const result = useMemo(
    () => (billInput.people.length > 0 ? calculateBill(billInput) : null),
    [billInput]
  )

  void result // result will be used by section components in Wave 3

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-semibold mb-8">Bill Splitter</h1>

      <div className="space-y-8">
        {/* PeopleSection — Plan 03 */}
        <div data-section="people">
          {/* placeholder: replaced in Plan 03 */}
        </div>

        {/* ItemsSection — Plan 04 */}
        <div data-section="items">
          {/* placeholder: replaced in Plan 04 */}
        </div>

        {/* TipSection — Plan 05 */}
        <div data-section="tip">
          {/* placeholder: replaced in Plan 05 */}
        </div>

        {/* TaxSection — Plan 05 */}
        <div data-section="tax">
          {/* placeholder: replaced in Plan 05 */}
        </div>
      </div>
    </div>
  )
}
