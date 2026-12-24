import { Modal } from '@/modules/core/components/Modal'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  body: string
  confirmLabel: string
  cancelLabel?: string
  tone?: 'default' | 'danger'
  isConfirming?: boolean
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { isOpen, title, body, confirmLabel, cancelLabel, tone = 'default', isConfirming = false, onConfirm, onClose } = props
  const t = useT(coreMessages)
  const closeUnlessBusy = () => !isConfirming && onClose()

  return (
    <Modal isOpen={isOpen} onClose={closeUnlessBusy} title={title}>
      <p className="text-sm text-muted">{body}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={isConfirming}>
          {cancelLabel ?? t('cancel')}
        </Button>
        <Button variant={tone === 'danger' ? 'danger' : 'primary'} isLoading={isConfirming} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
