import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Spinner } from '@/modules/core/design-system/Spinner'
import type { ButtonVariant, ButtonSize } from '@/modules/core/types/design-system.types'
import { buttonClasses } from '@/modules/core/lib/button-classes'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  icon?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  className,
  children,
  disabled,
  type = 'button',
  ...buttonProps
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, className)}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...buttonProps}
    >
      {isLoading ? <Spinner /> : icon}
      {children}
    </button>
  )
}
