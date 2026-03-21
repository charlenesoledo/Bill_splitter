import { useState, useRef } from 'react'
import type { BillResult } from '@/engine/types'
import { Button } from '@/components/ui/button'

interface SummarySectionProps {
  result: BillResult | null
}

function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`
}

export default function SummarySection({ result }: SummarySectionProps) {
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null)

  async function handleCopy() {
    if (!result) return
    const lines = [
      'Bill split:',
      ...result.perPerson.map(pt => `${pt.name}: ${formatCents(pt.totalCents)}`),
      `Total: ${formatCents(result.grandTotalCents)}`,
      ...(result.roundingNote ? [result.roundingNote] : []),
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      // fail silently — clipboard API failures are rare on HTTPS/localhost
    }
  }

  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">Summary</h2>
      {result === null ? (
        <p className="text-sm text-muted-foreground">
          Add people and items above to see the split
        </p>
      ) : (
        <>
          <div className="space-y-6">
            {result.perPerson.map(pt => (
              <div key={pt.personId}>
                <p className="text-base font-semibold">{pt.name}</p>
                <div className="pl-4 mt-1 space-y-0.5">
                  <div className="flex text-sm">
                    <span className="w-12 text-muted-foreground">Items</span>
                    <span className="tabular-nums">{formatCents(pt.subtotalCents)}</span>
                  </div>
                  <div className="flex text-sm">
                    <span className="w-12 text-muted-foreground">Tip</span>
                    <span className="tabular-nums">{formatCents(pt.tipCents)}</span>
                  </div>
                  <div className="flex text-sm">
                    <span className="w-12 text-muted-foreground">Tax</span>
                    <span className="tabular-nums">{formatCents(pt.taxCents)}</span>
                  </div>
                  <div className="flex text-sm font-semibold">
                    <span className="w-12">Total</span>
                    <span className="tabular-nums">{formatCents(pt.totalCents)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <hr className="border-border my-4" />
          <div className="flex text-base font-semibold">
            <span>Total</span>
            <span className="ml-auto tabular-nums">{formatCents(result.grandTotalCents)}</span>
          </div>
          {result.roundingNote && (
            <p className="text-sm text-muted-foreground mt-1">
              {result.roundingNote}
            </p>
          )}
        </>
      )}
      <Button
        className="w-full min-h-11 mt-4"
        disabled={result === null}
        onClick={handleCopy}
      >
        {copied ? 'Copied!' : 'Copy Summary'}
      </Button>
    </section>
  )
}
