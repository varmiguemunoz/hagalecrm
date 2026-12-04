import { cn } from '@/modules/core/utils/cn'

interface SpinnerProps {
  label?: string
  className?: string
}

export function Spinner({ label, className }: SpinnerProps) {
  const isDecorative = !label
  return <progress className={cn('spinner', className)} aria-label={label} aria-hidden={isDecorative} />
}
