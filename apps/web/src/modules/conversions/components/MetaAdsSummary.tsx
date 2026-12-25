import type { MetaConversionsStatus } from '@hagalecrm/shared'
import { useState } from 'react'
import { LuKeyRound, LuUnplug } from 'react-icons/lu'
import { MetaAdsLastDelivery } from '@/modules/conversions/components/MetaAdsLastDelivery'
import { useDisconnectMeta } from '@/modules/conversions/hooks/conversions.mutations'
import { conversionsMessages } from '@/modules/conversions/messages'
import { ConfirmDialog } from '@/modules/core/components/ConfirmDialog'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'

interface MetaAdsSummaryProps {
  crmId: string
  status: MetaConversionsStatus
  onReplace: () => void
}

export function MetaAdsSummary({ crmId, status, onReplace }: MetaAdsSummaryProps) {
  const t = useT(conversionsMessages)
  const disconnect = useDisconnectMeta(crmId)
  const [isConfirming, setIsConfirming] = useState(false)

  return (
    <div className="flex flex-col gap-4 rounded-ui border border-line bg-surface p-5">
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_minmax(0,1fr)]">
        <dt className="text-muted">{t('pixelId')}</dt>
        <dd className="break-all">{status.pixelId}</dd>
        <dt className="text-muted">{t('maskedToken')}</dt>
        <dd>••••{status.tokenHint}</dd>
        {status.testEventCode && (
          <>
            <dt className="text-muted">{t('testEventCode')}</dt>
            <dd className="break-all">{status.testEventCode}</dd>
          </>
        )}
      </dl>
      <MetaAdsLastDelivery status={status} />
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" size="sm" icon={<LuKeyRound aria-hidden />} onClick={onReplace}>
          {t('replaceToken')}
        </Button>
        <Button variant="danger" size="sm" icon={<LuUnplug aria-hidden />} onClick={() => setIsConfirming(true)}>
          {t('disconnect')}
        </Button>
      </div>
      <ConfirmDialog
        isOpen={isConfirming}
        tone="danger"
        title={t('disconnectTitle')}
        body={t('disconnectBody')}
        confirmLabel={t('disconnect')}
        isConfirming={disconnect.isPending}
        onConfirm={() => disconnect.mutate(undefined, { onSuccess: () => setIsConfirming(false) })}
        onClose={() => setIsConfirming(false)}
      />
    </div>
  )
}
