import { WhatsappAlertPreview } from '@/modules/auth/components/WhatsappAlertPreview'
import { WhatsappPhoneForm } from '@/modules/auth/components/WhatsappPhoneForm'
import { authMessages } from '@/modules/auth/messages'
import { Modal } from '@/modules/core/components/Modal'
import { useT } from '@/modules/core/lib/i18n'

interface WhatsappAlertsModalProps {
  isOpen: boolean
  phone: string | null
  onClose: () => void
}

export function WhatsappAlertsModal({ isOpen, phone, onClose }: WhatsappAlertsModalProps) {
  const t = useT(authMessages)

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('whatsappAlerts')}>
      <p className="text-sm">{t('whatsappAlertsBody')}</p>
      <div className="mt-5">
        <WhatsappAlertPreview />
      </div>
      <div className="mt-6">{isOpen && <WhatsappPhoneForm phone={phone} onDone={onClose} />}</div>
    </Modal>
  )
}
