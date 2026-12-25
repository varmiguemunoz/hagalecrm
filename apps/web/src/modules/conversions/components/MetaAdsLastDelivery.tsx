import type { MetaConversionsStatus } from '@hagalecrm/shared'
import { lastDelivery } from '@/modules/conversions/lib/last-delivery'
import { conversionsMessages } from '@/modules/conversions/messages'
import { formatDateTime } from '@/modules/core/lib/format'
import { useLocale, useT } from '@/modules/core/lib/i18n'

export function MetaAdsLastDelivery({ status }: { status: MetaConversionsStatus }) {
  const t = useT(conversionsMessages)
  const { locale } = useLocale()
  const delivery = lastDelivery(status)

  if (delivery.kind === 'none') return <p className="text-sm text-muted">{t('nothingSent')}</p>

  if (delivery.kind === 'sent') {
    return (
      <p className="text-sm text-muted">
        {t('lastSent')}: {formatDateTime(delivery.at, locale)}
      </p>
    )
  }

  return (
    <p role="alert" className="break-words rounded-ui bg-danger-soft px-3 py-2 text-sm text-danger">
      {t('lastError')}
      {delivery.at && ` (${formatDateTime(delivery.at, locale)})`}: {delivery.message}
    </p>
  )
}
