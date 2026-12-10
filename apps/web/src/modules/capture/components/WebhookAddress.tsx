import type { WebhookIntegration } from '@hagalecrm/shared'
import { maskedKey } from '@/modules/capture/lib/webhook-guide'
import { captureMessages } from '@/modules/capture/messages'
import { intakeUrl } from '@/modules/capture/services/capture.service'
import { CopyButton } from '@/modules/core/components/CopyButton'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatDateTime } from '@/modules/core/lib/format'

export function WebhookAddress({ integration, freshKey }: { integration: WebhookIntegration; freshKey: string | null }) {
  const t = useT(captureMessages)
  const { locale } = useLocale()
  const address = freshKey ? intakeUrl(freshKey) : intakeUrl(maskedKey(integration.keyPrefix ?? ''))

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">{t('webhookUrl')}</p>
      <div className="flex flex-wrap items-center gap-3">
        <code className="min-w-0 flex-1 overflow-x-auto rounded-ui border border-line-strong bg-paper px-3 py-2 font-mono text-sm whitespace-nowrap">
          <span className="text-muted">POST </span>
          {address}
        </code>
        {freshKey && <CopyButton text={intakeUrl(freshKey)} />}
      </div>
      <p className={freshKey ? 'text-sm font-semibold text-warning' : 'text-sm text-muted'}>
        {freshKey ? t('webhookNewKey') : t('webhookMasked')}
      </p>
      <p className="text-sm text-muted">
        {integration.lastReceivedAt
          ? t('webhookLastReceived', { date: formatDateTime(integration.lastReceivedAt, locale) })
          : t('webhookNeverReceived')}
      </p>
    </div>
  )
}
