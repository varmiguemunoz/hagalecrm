import type { ComponentProps } from 'react'
import { LuChevronDown } from 'react-icons/lu'
import { controlClasses, FieldFrame } from '@/modules/core/components/form/FieldFrame'
import { useFieldIds } from '@/modules/core/components/form/useFieldIds'
import { cn } from '@/modules/core/utils/cn'

export interface SelectOption {
  value: string
  label: string
}

interface SelectFieldProps extends ComponentProps<'select'> {
  label: string
  options: SelectOption[]
  placeholder?: string
  hint?: string
  error?: string
}

export function SelectField({ label, options, placeholder, hint, error, className, ...selectProps }: SelectFieldProps) {
  const ids = useFieldIds({ hint, error })

  return (
    <FieldFrame label={label} hint={hint} error={error} ids={ids}>
      <div className="relative">
        <select
          id={ids.controlId}
          aria-invalid={ids.isInvalid}
          aria-describedby={ids.describedBy}
          className={cn(controlClasses, 'h-10 appearance-none pr-9', className)}
          {...selectProps}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <LuChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
      </div>
    </FieldFrame>
  )
}
