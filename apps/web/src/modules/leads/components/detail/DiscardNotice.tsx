import type { Lead } from '@hagalecrm/shared'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatLongDate } from '@/modules/core/lib/format'
import { leadsMessages } from '@/modules/leads/messages'

export function DiscardNotice({ lead }: { lead: Lead }) {
  const t = useT(leadsMessages)
  const { locale } = useLocale()
  if (!lead.discard) return null

  const date = formatLongDate(lead.discard.discardedAt, locale)
  return (
    <div className="mb-8 max-w-3xl rounded-ui bg-warning-soft px-4 py-3 text-warning">
      <p className="font-semibold">{t('discardedOn', { date, category: t(lead.discard.category) })}</p>
      {lead.discard.reason && <p className="mt-1 text-sm wrap-anywhere">{lead.discard.reason}</p>}
    </div>
  )
}
