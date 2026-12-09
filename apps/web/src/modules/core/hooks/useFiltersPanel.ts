import { useState } from 'react'
import type { FilterValues } from '@/modules/core/types/url-state.types'

export function countActive(values: FilterValues) {
  return Object.values(values).filter((value) => value !== '').length
}

export function useFiltersPanel<Values extends FilterValues>(applied: Values, onApply: (values: Values) => void) {
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState(applied)

  const open = () => {
    setDraft(applied)
    setIsOpen(true)
  }
  const close = () => setIsOpen(false)
  const change = (name: keyof Values, value: string) => setDraft((current) => ({ ...current, [name]: value }))
  const apply = () => {
    onApply(draft)
    close()
  }
  const clear = () => {
    const empty = Object.fromEntries(Object.keys(applied).map((name) => [name, ''])) as Values
    onApply(empty)
    close()
  }

  return { isOpen, open, close, draft, change, apply, clear, activeCount: countActive(applied) }
}
