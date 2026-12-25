import type { MetaConversionsStatus } from '@hagalecrm/shared'
import { useState } from 'react'
import { MetaAdsForm } from '@/modules/conversions/components/MetaAdsForm'
import { MetaAdsGuide } from '@/modules/conversions/components/MetaAdsGuide'
import { MetaAdsSummary } from '@/modules/conversions/components/MetaAdsSummary'
import { conversionsMessages } from '@/modules/conversions/messages'
import { useT } from '@/modules/core/lib/i18n'

interface MetaAdsConnectionProps {
  crmId: string
  status: MetaConversionsStatus
}

export function MetaAdsConnection({ crmId, status }: MetaAdsConnectionProps) {
  const t = useT(conversionsMessages)
  const [isReplacing, setIsReplacing] = useState(false)

  if (!status.isAvailable) return <p className="text-sm text-muted">{t('notAvailable')}</p>

  if (status.isConnected && !isReplacing) {
    return <MetaAdsSummary crmId={crmId} status={status} onReplace={() => setIsReplacing(true)} />
  }

  return (
    <>
      <MetaAdsForm
        crmId={crmId}
        status={status}
        onSaved={() => setIsReplacing(false)}
        onCancel={isReplacing ? () => setIsReplacing(false) : undefined}
      />
      <MetaAdsGuide />
    </>
  )
}
