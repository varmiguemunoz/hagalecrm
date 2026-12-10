import type { ComponentProps } from 'react'
import { FieldFrame } from '@/modules/core/components/form/FieldFrame'
import { useFieldIds } from '@/modules/core/hooks/useFieldIds'
import { cn } from '@/modules/core/lib/cn'
import { controlClasses } from '@/modules/core/lib/form-field-classes'

interface TextFieldProps extends ComponentProps<'input'> {
  label: string
  hint?: string
  error?: string
}

export function TextField({ label, hint, error, className, ...inputProps }: TextFieldProps) {
  const ids = useFieldIds({ hint, error })

  return (
    <FieldFrame label={label} hint={hint} error={error} ids={ids}>
      <input
        id={ids.controlId}
        aria-invalid={ids.isInvalid}
        aria-describedby={ids.describedBy}
        className={cn(controlClasses, 'h-10', className)}
        {...inputProps}
      />
    </FieldFrame>
  )
}
