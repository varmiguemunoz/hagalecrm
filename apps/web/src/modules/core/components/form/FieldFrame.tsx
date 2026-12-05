import type { ReactNode } from 'react'
import { LuCircleAlert } from 'react-icons/lu'
import type { FieldIds } from '@/modules/core/components/form/useFieldIds'

interface FieldFrameProps {
  label: string
  hint?: string
  error?: string
  ids: FieldIds
  children: ReactNode
}

export const controlClasses =
  'w-full rounded-ui border border-line-strong bg-paper px-3 text-sm text-ink placeholder:text-muted aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-55'

export function FieldFrame({ label, hint, error, ids, children }: FieldFrameProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={ids.controlId} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && (
        <p id={ids.hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={ids.errorId} className="flex items-start gap-1.5 text-sm text-danger">
          <LuCircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}
