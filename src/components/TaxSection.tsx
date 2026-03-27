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
  billTotalCents: number
  dispatch: Dispatch<BillAction>
}

export default function TaxSection({ taxCents, taxSplitMode, billTotalCents, dispatch }: TaxSectionProps) {
  const [display, setDisplay] = useState(() => taxCents === 0 ? '' : (taxCents / 100).toFixed(2))
  const [taxInputMode, setTaxInputMode] = useState<'$' | '%'>('$')

  useEffect(() => {
    // Sync display when external state resets taxCents to 0 (e.g., form clear)
    // Guard: only reset on zero — do NOT overwrite mid-session user-typed value
    if (taxCents === 0) setDisplay('')
  }, [taxCents])

  function handleBlur() {
    if (taxInputMode === '%') {
      const parsed = parseFloat(display.replace(',', '.'))
      const percent = isNaN(parsed) ? 0 : Math.min(100, Math.max(0, parsed))
      const cents = Math.round(percent * billTotalCents / 100)
      dispatch({ type: 'SET_TAX_CENTS', taxCents: cents })
    } else {
      dispatch({ type: 'SET_TAX_CENTS', taxCents: parseDollarsToCents(display) })
    }
  }

  function handleFocus(e: React.FocusEvent<HTMLInputElement>) {
    // Android Chrome keyboard overlap fix
    setTimeout(() => e.target.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 300)
  }

  function handleModeChange(val: string) {
    // Guard: Radix fires onValueChange('') on deselect — ignore
    if (!val) return
    setTaxInputMode(val as '$' | '%')
    setDisplay('') // Clear stale value on mode switch (Success Criterion 4)
    dispatch({ type: 'SET_TAX_CENTS', taxCents: 0 }) // Reset engine state on mode switch
  }

  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">Tax</h2>

      {/* Input mode toggle — $ vs % */}
      <ToggleGroup
        type="single"
        value={taxInputMode}
        onValueChange={handleModeChange}
        className="mb-4"
      >
        <ToggleGroupItem value="$" className="min-h-11">$</ToggleGroupItem>
        <ToggleGroupItem value="%" className="min-h-11">%</ToggleGroupItem>
      </ToggleGroup>

      <div className="mb-4">
        <Label htmlFor="tax-input" className="text-sm mb-1 block">
          {taxInputMode === '%' ? 'Tax %' : 'Tax amount'}
        </Label>
        {taxInputMode === '%' ? (
          <div className="flex items-center gap-2">
            <Input
              id="tax-input"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={display}
              onChange={e => setDisplay(e.target.value)}
              onBlur={handleBlur}
              onFocus={handleFocus}
              className="h-11 w-24"
            />
            <span className="text-sm text-muted-foreground">%</span>
          </div>
        ) : (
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
        )}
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
