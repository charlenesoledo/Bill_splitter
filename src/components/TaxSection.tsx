import { useState, useEffect } from 'react'
import type { Dispatch } from 'react'
import type { TaxSplitMode } from '@/engine/types'
import type { BillAction } from '@/App'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { parseDollarsToCents } from '@/lib/parseDollarsToCents'

interface TaxSectionProps {
  taxCents: number
  taxSplitMode: TaxSplitMode
  dispatch: Dispatch<BillAction>
}

export default function TaxSection({ taxCents, taxSplitMode, dispatch }: TaxSectionProps) {
  const [display, setDisplay] = useState(() => taxCents === 0 ? '' : (taxCents / 100).toFixed(2))

  useEffect(() => {
    // Sync display when external state resets taxCents to 0 (e.g., form clear)
    // Guard: only reset on zero — do NOT overwrite mid-session user-typed value
    if (taxCents === 0) setDisplay('')
  }, [taxCents])

  function handleBlur() {
    dispatch({ type: 'SET_TAX_CENTS', taxCents: parseDollarsToCents(display) })
  }

  function handleFocus(e: React.FocusEvent<HTMLInputElement>) {
    // Android Chrome keyboard overlap fix
    setTimeout(() => e.target.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 300)
  }

  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">Tax</h2>

      <div className="mb-4">
        <Label htmlFor="tax-input" className="text-sm mb-1 block">
          Tax amount
        </Label>
        <Input
          id="tax-input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          value={display}
          onChange={e => setDisplay(e.target.value)}
          onBlur={handleBlur}
          onFocus={handleFocus}
          className="h-11"
        />
      </div>

      <div>
        <p className="text-sm mb-2">Split tax</p>
        <ToggleGroup
          type="single"
          value={taxSplitMode}
          onValueChange={val => {
            // Guard: Radix fires onValueChange('') on deselect
            if (val) dispatch({ type: 'SET_TAX_SPLIT_MODE', mode: val as TaxSplitMode })
          }}
        >
          <ToggleGroupItem value="equal" className="min-h-11">Equal</ToggleGroupItem>
          <ToggleGroupItem value="proportional" className="min-h-11">Proportional</ToggleGroupItem>
        </ToggleGroup>
      </div>
    </section>
  )
}
