import type { Dispatch } from 'react'
import type { TipSplitMode } from '@/engine/types'
import type { BillAction } from '@/App'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

interface TipSectionProps {
  tipPercent: number
  tipSplitMode: TipSplitMode
  dispatch: Dispatch<BillAction>
}

export default function TipSection({ tipPercent, tipSplitMode, dispatch }: TipSectionProps) {
  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">Tip</h2>

      <ToggleGroup
        type="single"
        value={String(tipPercent)}
        onValueChange={val => {
          // Guard: Radix fires onValueChange('') when user clicks already-selected item
          if (val) dispatch({ type: 'SET_TIP_PERCENT', tipPercent: Number(val) })
        }}
        className="mb-4"
      >
        <ToggleGroupItem value="15" className="min-h-11">15%</ToggleGroupItem>
        <ToggleGroupItem value="18" className="min-h-11">18%</ToggleGroupItem>
        <ToggleGroupItem value="20" className="min-h-11">20%</ToggleGroupItem>
      </ToggleGroup>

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
