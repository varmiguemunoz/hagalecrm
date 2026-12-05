import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useModalDialog } from '@/modules/core/hooks/useModalDialog'
import { getOverlayRoot } from '@/modules/core/lib/overlay-root'

interface DrawerProps {
  isOpen: boolean
  onClose: () => void
  label: string
  side?: 'left' | 'right'
  size?: 'narrow' | 'wide'
  children: ReactNode
}

export function Drawer({ isOpen, onClose, label, side = 'right', size = 'narrow', children }: DrawerProps) {
  const { dialogRef, closeWhenClickingOutside } = useModalDialog(isOpen, onClose)

  const dialog = (
    <dialog
      ref={dialogRef}
      data-side={side}
      data-size={size}
      className="overlay overlay-drawer"
      aria-label={label}
      closedby="any"
      onClose={onClose}
      onClick={closeWhenClickingOutside}
    >
      {children}
    </dialog>
  )

  return createPortal(dialog, getOverlayRoot())
}
