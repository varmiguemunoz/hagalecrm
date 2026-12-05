import type { WebhookIntegration } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { useId, useState } from 'react'
import { LuBookOpen, LuKeyRound, LuRefreshCw } from 'react-icons/lu'
import { WebhookGuideDrawer } from '@/modules/capture/components/WebhookGuideDrawer'
import { WebhookSettingsForm } from '@/modules/capture/components/WebhookSettingsForm'
import { useRotateWebhookKey } from '@/modules/capture/hooks/capture.mutations'
import { captureQueries } from '@/modules/capture/hooks/capture.queries'
import { maskedKey } from '@/modules/capture/lib/webhook-guide'
import { captureMessages } from '@/modules/capture/messages'
import { intakeUrl } from '@/modules/capture/services/capture.service'
import { ConfirmDialog } from '@/modules/core/components/ConfirmDialog'
import { CopyButton } from '@/modules/core/components/CopyButton'
import { FormError } from '@/modules/core/components/form/FormError'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatDateTime } from '@/modules/core/utils/format'

function WebhookAddress({ integration, freshKey }: { integration: WebhookIntegration; freshKey: string | null }) {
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

export function WebhookSection({ crmId }: { crmId: string }) {
  const t = useT(captureMessages)
  const titleId = useId()
  const webhookQuery = useQuery(captureQueries.webhook(crmId))
  const rotateKey = useRotateWebhookKey(crmId)
  const [freshKey, setFreshKey] = useState<string | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isGuideOpen, setIsGuideOpen] = useState(false)
  const integration = webhookQuery.data

  const generate = () =>
    rotateKey.mutate(undefined, {
      onSuccess: ({ key }) => {
        setFreshKey(key)
        setIsConfirming(false)
      },
    })

  return (
    <section aria-labelledby={titleId} className="flex max-w-3xl flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h2 id={titleId} className="title-display text-section-title">
            {t('webhookTitle')}
          </h2>
          <p className="mt-2 text-muted">{t('webhookBody')}</p>
        </div>
        <Button variant="ghost" icon={<LuBookOpen aria-hidden />} onClick={() => setIsGuideOpen(true)}>
          {t('webhookGuide')}
        </Button>
      </div>
      {!integration ? (
        <Skeleton className="h-24 w-full" />
      ) : integration.isConfigured ? (
        <div className="flex flex-col gap-8 rounded-ui border border-line bg-surface p-5">
          <WebhookAddress integration={integration} freshKey={freshKey} />
          <Button
            variant="secondary"
            size="sm"
            className="self-start"
            icon={<LuRefreshCw aria-hidden />}
            onClick={() => setIsConfirming(true)}
          >
            {t('webhookRegenerate')}
          </Button>
          <WebhookSettingsForm key={integration.keyPrefix} crmId={crmId} settings={integration.settings} />
        </div>
      ) : (
        <Button className="self-start" icon={<LuKeyRound aria-hidden />} isLoading={rotateKey.isPending} onClick={generate}>
          {t('webhookGenerate')}
        </Button>
      )}
      <FormError message={rotateKey.isError ? t('webhookRotateFailed') : undefined} />
      <ConfirmDialog
        isOpen={isConfirming}
        tone="danger"
        title={t('webhookConfirmTitle')}
        body={t('webhookConfirmBody')}
        confirmLabel={t('webhookRegenerate')}
        isConfirming={rotateKey.isPending}
        onConfirm={generate}
        onClose={() => setIsConfirming(false)}
      />
      <WebhookGuideDrawer isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </section>
  )
}
