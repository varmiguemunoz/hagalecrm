import type { useFieldIds } from '@/modules/core/hooks/useFieldIds'

export interface SelectOption {
  value: string
  label: string
}

export interface FieldTexts {
  hint?: string
  error?: string
}

export type FieldIds = ReturnType<typeof useFieldIds>

export interface RichOption<Value extends string = string> {
  value: Value
  title: string
  description?: string
}
