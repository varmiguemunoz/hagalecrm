import { Modal } from '@/modules/core/components/Modal'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { crmSettingsMessages } from '@/modules/crm-settings/messages'

interface DeleteCrmDialogProps {
  isOpen: boolean
  crmName: string
  hasLeads: boolean
  isDeleting: boolean
  onDelete: (downloadFirst: boolean) => void
  onClose: () => void
}

export function DeleteCrmDialog({ isOpen, crmName, hasLeads, isDeleting, onDelete, onClose }: DeleteCrmDialogProps) {
  const t = useT(crmSettingsMessages)
  const closeUnlessBusy = () => !isDeleting && onClose()

  return (
    <Modal isOpen={isOpen} onClose={closeUnlessBusy} title={t('deleteTitle', { name: crmName })}>
      <p className="text-sm text-muted">{hasLeads ? t('downloadBeforeDeleteBody') : t('deleteBody')}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        {hasLeads ? (
          <>
            <Button variant="secondary" disabled={isDeleting} onClick={() => onDelete(false)}>
              {t('deleteWithoutDownload')}
            </Button>
            <Button variant="danger" isLoading={isDeleting} onClick={() => onDelete(true)}>
              {t('downloadAndDelete')}
            </Button>
          </>
        ) : (
          <Button variant="danger" isLoading={isDeleting} onClick={() => onDelete(false)}>
            {t('deleteCrm')}
          </Button>
        )}
      </div>
    </Modal>
  )
}
