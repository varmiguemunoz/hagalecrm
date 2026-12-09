import { useId } from 'react'
import type { FieldTexts } from '@/modules/core/types/form.types'

export function useFieldIds({ hint, error }: FieldTexts) {
  const controlId = useId()
  const hintId = `${controlId}-hint`
  const errorId = `${controlId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return { controlId, hintId, errorId, describedBy, isInvalid: Boolean(error) }
}
