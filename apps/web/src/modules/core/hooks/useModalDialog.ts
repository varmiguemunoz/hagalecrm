import { type MouseEvent, useEffect, useRef } from 'react'

const browserSupportsClosedBy = 'closedBy' in HTMLDialogElement.prototype
const AUTOFOCUS_SELECTOR = '[data-autofocus]'

export function useModalDialog(isOpen: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
      dialog.querySelector<HTMLElement>(AUTOFOCUS_SELECTOR)?.focus()
    }
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  const closeWhenClickingOutside = (event: MouseEvent<HTMLDialogElement>) => {
    if (browserSupportsClosedBy) return
    if (event.target !== event.currentTarget) return

    const box = event.currentTarget.getBoundingClientRect()
    const clickedOutside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom
    if (clickedOutside) onClose()
  }

  return { dialogRef, closeWhenClickingOutside }
}
