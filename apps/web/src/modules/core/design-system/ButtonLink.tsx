import type { ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import type { ButtonVariant, ButtonSize } from '@/modules/core/types/design-system.types'
import { buttonClasses } from '@/modules/core/lib/button-classes'

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: ReactNode
  className?: string
}

export function ButtonLink({ variant = 'primary', size = 'md', icon, className, children, ...linkProps }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...linkProps}>
      {icon}
      {children}
    </Link>
  )
}
