import type { ComponentProps } from 'react'
import { FieldFrame } from '@/modules/core/components/form/FieldFrame'
import { useFieldIds } from '@/modules/core/hooks/useFieldIds'
import { cn } from '@/modules/core/lib/cn'
import { controlClasses } from '@/modules/core/lib/form-field-classes'

interface TextAreaFieldProps extends ComponentProps<'textarea'> {
  label: string
  hint?: string
  error?: string
}

export function TextAreaField({ label, hint, error, className, rows = 4, ...textAreaProps }: TextAreaFieldProps) {
  const ids = useFieldIds({ hint, error })

  return (
    <FieldFrame label={label} hint={hint} error={error} ids={ids}>
      <textarea
        id={ids.controlId}
        rows={rows}
        aria-invalid={ids.isInvalid}
        aria-describedby={ids.describedBy}
        className={cn(controlClasses, 'field-sizing-content min-h-24 py-2', className)}
        {...textAreaProps}
      />
    </FieldFrame>
  )
}
