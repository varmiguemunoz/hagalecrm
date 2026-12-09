import { cn } from '@/modules/core/lib/cn'
import type { ButtonVariant, ButtonSize } from '@/modules/core/types/design-system.types'

const baseClasses =
  'inline-flex items-center justify-center gap-2 rounded-ui font-semibold whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55'

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-ink hover:bg-accent-hover',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-sunken',
  ghost: 'text-ink hover:bg-sunken',
  danger: 'bg-danger text-accent-ink hover:bg-danger/85',
  rail: 'text-rail-ink hover:bg-rail-raised',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
}

export function buttonClasses(variant: ButtonVariant, size: ButtonSize, className?: string) {
  return cn(baseClasses, variantClasses[variant], sizeClasses[size], className)
}
