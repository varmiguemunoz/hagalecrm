import { type ReactNode, useId } from 'react'
import { createPortal } from 'react-dom'
import { LuX } from 'react-icons/lu'
import { useModalDialog } from '@/modules/core/hooks/useModalDialog'
import { useT } from '@/modules/core/lib/i18n'
import { getOverlayRoot } from '@/modules/core/lib/overlay-root'
import { coreMessages } from '@/modules/core/messages'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
  size?: 'default' | 'wide'
}

export function Modal({ isOpen, onClose, title, children, size = 'default' }: ModalProps) {
  const t = useT(coreMessages)
  const titleId = useId()
  const { dialogRef, closeWhenClickingOutside } = useModalDialog(isOpen, onClose)

  const dialog = (
    <dialog
      ref={dialogRef}
      className={size === 'wide' ? 'overlay overlay-modal overlay-modal-wide' : 'overlay overlay-modal'}
      aria-labelledby={titleId}
      closedby="any"
      onClose={onClose}
      onClick={closeWhenClickingOutside}
    >
      <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-ui border border-line bg-surface p-6 shadow-[0_12px_40px_var(--app-shadow-color)]">
        <div className="flex items-start justify-between gap-4">
          <h1 id={titleId} className="title-display text-section-title">
            {title}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="-m-1 rounded-ui p-1 text-muted hover:bg-sunken hover:text-ink"
          >
            <LuX aria-hidden className="size-5" />
          </button>
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </dialog>
  )

  return createPortal(dialog, getOverlayRoot())
}
