import { useState } from 'react'
import type { Dispatch } from 'react'
import type { TipSplitMode } from '@/engine/types'
import type { BillAction } from '@/App'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface TipSectionProps {
  tipPercent: number
  tipSplitMode: TipSplitMode
  dispatch: Dispatch<BillAction>
}

const PRESETS = [15, 18, 20]

export default function TipSection({ tipPercent, tipSplitMode, dispatch }: TipSectionProps) {
  // Local display state for the custom input — never dispatch mid-type
  const [customDisplay, setCustomDisplay] = useState('')

  // Derive which preset (if any) is currently active from the prop
  // A preset is active only when tipPercent exactly matches 15, 18, or 20
  // AND the custom field is empty (user hasn't overridden it)
  const activePreset = PRESETS.includes(tipPercent) && customDisplay === ''
    ? String(tipPercent)
    : ''

  function handlePresetChange(val: string) {
    // Guard: Radix fires onValueChange('') when user clicks already-selected item
    if (!val) return
    // Clear the custom field so the preset becomes visually active
    setCustomDisplay('')
    dispatch({ type: 'SET_TIP_PERCENT', tipPercent: Number(val) })
  }

  function handleCustomBlur() {
    const parsed = parseFloat(customDisplay)
    if (isNaN(parsed) || customDisplay.trim() === '') {
      // Non-numeric or empty: clear display, restore to current tipPercent
      // (the prop already holds the right value — just clear the display field)
      setCustomDisplay('')
      // If no valid preset is active either, dispatch 0
      if (!PRESETS.includes(tipPercent)) {
        dispatch({ type: 'SET_TIP_PERCENT', tipPercent: 0 })
      }
      return
    }
    const clamped = Math.min(100, Math.max(0, parsed))
    // Update display to show the clamped value (or clear if 0 and no explicit intent)
    setCustomDisplay(clamped === 0 ? '' : String(clamped))
    dispatch({ type: 'SET_TIP_PERCENT', tipPercent: clamped })
  }

  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">Tip</h2>

      <ToggleGroup
        type="single"
        value={activePreset}
        onValueChange={handlePresetChange}
        className="mb-4"
      >
        <ToggleGroupItem value="15" className="min-h-11">15%</ToggleGroupItem>
        <ToggleGroupItem value="18" className="min-h-11">18%</ToggleGroupItem>
        <ToggleGroupItem value="20" className="min-h-11">20%</ToggleGroupItem>
      </ToggleGroup>

      <div className="mb-4">
        <Label htmlFor="custom-tip-input" className="text-sm mb-1 block">
          Custom %
        </Label>
        <div className="flex items-center gap-2">
          <Input
            id="custom-tip-input"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={customDisplay}
            onChange={e => setCustomDisplay(e.target.value)}
            onBlur={handleCustomBlur}
            className="h-11 w-24"
          />
          <span className="text-sm">%</span>
        </div>
      </div>

      <div>
        <p className="text-sm mb-2">Split tip</p>
        <ToggleGroup
          type="single"
          value={tipSplitMode}
          onValueChange={val => {
            if (val) dispatch({ type: 'SET_TIP_SPLIT_MODE', mode: val as TipSplitMode })
          }}
        >
          <ToggleGroupItem value="equal" className="min-h-11">Equal</ToggleGroupItem>
          <ToggleGroupItem value="proportional" className="min-h-11">Proportional</ToggleGroupItem>
        </ToggleGroup>
      </div>
    </section>
  )
}
