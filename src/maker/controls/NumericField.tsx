import { useState } from 'react'
import { Input } from '@/components/ui/input'

interface NumericFieldProps {
  id: string
  value: number
  min?: number
  max?: number
  step?: number
  className?: string
  onCommit: (next: number) => void
}

export function NumericField({ id, value, min, max, step, className, onCommit }: NumericFieldProps) {
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <Input
      id={id}
      className={className}
      type="number"
      min={min}
      max={max}
      step={step}
      value={draft ?? String(value)}
      onFocus={() => setDraft(String(value))}
      onChange={(event) => {
        const text = event.target.value
        setDraft(text)
        if (text.trim() === '') return
        const next = Number(text)
        if (Number.isFinite(next)) onCommit(next)
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.currentTarget.blur()
      }}
    />
  )
}
