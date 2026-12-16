import { useQuery } from '@tanstack/react-query'
import { useId, useState } from 'react'
import { LuMessageCircle, LuRotateCcw } from 'react-icons/lu'
import { WhatsappAlertsModal } from '@/modules/auth/components/WhatsappAlertsModal'
import { authQueries } from '@/modules/auth/hooks/auth.queries'
import { authMessages } from '@/modules/auth/messages'
import { Badge } from '@/modules/core/design-system/Badge'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

export function WhatsappAlertsPanel() {
  const t = useT(authMessages)
  const tc = useT(coreMessages)
  const titleId = useId()
  const meQuery = useQuery(authQueries.me())
  const [isModalOpen, setIsModalOpen] = useState(false)
  const phone = meQuery.data?.user.phone ?? null

  return (
    <section
      aria-labelledby={titleId}
      className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-ui border border-line p-6"
    >
      <div className="flex max-w-xl flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id={titleId} className="title-display text-section-title">
            {t('whatsappAlerts')}
          </h2>
          {phone && <Badge tone="success">{t('whatsappAlertsActive')}</Badge>}
        </div>
        {meQuery.isPending && <Skeleton className="h-5 w-80 max-w-full" />}
        {meQuery.isError && (
          <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-danger">
            {t('whatsappAlertsLoadFailed')}
            <Button variant="secondary" size="sm" icon={<LuRotateCcw aria-hidden />} onClick={() => void meQuery.refetch()}>
              {tc('retry')}
            </Button>
          </div>
        )}
        {meQuery.isSuccess && <p className="text-sm text-muted">{phone ? t('whatsappAlertsOn', { phone }) : t('whatsappAlertsOff')}</p>}
      </div>
      {meQuery.isSuccess && (
        <Button variant={phone ? 'secondary' : 'primary'} icon={<LuMessageCircle aria-hidden />} onClick={() => setIsModalOpen(true)}>
          {phone ? t('changeWhatsapp') : t('addWhatsapp')}
        </Button>
      )}
      <WhatsappAlertsModal isOpen={isModalOpen} phone={phone} onClose={() => setIsModalOpen(false)} />
    </section>
  )
}
