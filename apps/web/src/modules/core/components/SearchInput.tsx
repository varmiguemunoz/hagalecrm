import type { ComponentProps } from 'react'
import { LuSearch } from 'react-icons/lu'
import { cn } from '@/modules/core/lib/cn'

interface SearchInputProps extends Omit<ComponentProps<'input'>, 'type' | 'value' | 'onChange'> {
  label: string
  value: string
  onValueChange: (value: string) => void
}

export function SearchInput({ label, value, onValueChange, placeholder, className, ...inputProps }: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <LuSearch aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder ?? label}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className="h-10 w-full rounded-ui border border-line-strong bg-paper pr-3 pl-9 text-sm max-sm:text-base text-ink placeholder:text-muted"
        {...inputProps}
      />
    </div>
  )
}
