import { useState } from 'react'
import type { Dispatch } from 'react'
import type { Person } from '@/engine/types'
import type { BillAction } from '@/App'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

interface PeopleSectionProps {
  people: Person[]
  dispatch: Dispatch<BillAction>
}

export default function PeopleSection({ people, dispatch }: PeopleSectionProps) {
  const [name, setName] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    dispatch({ type: 'ADD_PERSON', name: trimmed })
    setName('')
  }

  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">People</h2>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <Input
          type="text"
          inputMode="text"
          autoComplete="off"
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
          className="flex-1 h-11"
        />
        <Button type="submit">Add Person</Button>
      </form>

      {people.length === 0 ? (
        <p className="text-sm text-muted-foreground">Add people to get started</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {people.map(person => (
            <Badge key={person.id}>{person.name}</Badge>
          ))}
        </div>
      )}
    </section>
  )
}
