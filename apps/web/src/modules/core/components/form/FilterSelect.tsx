import { LuChevronDown } from 'react-icons/lu'
import { cn } from '@/modules/core/lib/cn'
import type { SelectOption } from '@/modules/core/types/form.types'

interface FilterSelectProps {
  label: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
}

export function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  const isActive = value !== ''

  return (
    <span className="relative inline-flex min-w-40 flex-1 sm:flex-none">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'h-10 w-full appearance-none rounded-ui border bg-paper pr-9 pl-3 text-sm max-sm:text-base text-ink',
          isActive ? 'border-ink font-semibold' : 'border-line-strong',
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <LuChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
    </span>
  )
}
