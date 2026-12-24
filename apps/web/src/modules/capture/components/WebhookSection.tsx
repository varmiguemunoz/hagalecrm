import { useQuery } from '@tanstack/react-query'
import { useId, useState } from 'react'
import { LuBookOpen, LuKeyRound, LuRefreshCw } from 'react-icons/lu'
import { WebhookGuideDrawer } from '@/modules/capture/components/WebhookGuideDrawer'
import { WebhookSettingsForm } from '@/modules/capture/components/WebhookSettingsForm'
import { useRotateWebhookKey } from '@/modules/capture/hooks/capture.mutations'
import { captureQueries } from '@/modules/capture/hooks/capture.queries'
import { captureMessages } from '@/modules/capture/messages'
import { ConfirmDialog } from '@/modules/core/components/ConfirmDialog'
import { FormError } from '@/modules/core/components/form/FormError'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useT } from '@/modules/core/lib/i18n'
import { WebhookAddress } from '@/modules/capture/components/WebhookAddress'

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
    <div role="group" aria-labelledby={titleId} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex max-w-xl flex-col gap-1">
          <h3 id={titleId} className="font-semibold">
            {t('webhookTitle')}
          </h3>
          <p className="text-sm text-muted">{t('webhookBody')}</p>
        </div>
        <Button variant="ghost" size="sm" icon={<LuBookOpen aria-hidden />} onClick={() => setIsGuideOpen(true)}>
          {t('webhookGuide')}
        </Button>
      </div>
      {!integration ? (
        <Skeleton className="h-24 w-full" />
      ) : integration.isConfigured ? (
        <div className="flex flex-col gap-6 rounded-ui border border-line bg-surface p-5">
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
    </div>
  )
}
