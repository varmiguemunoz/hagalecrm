import type { Lead } from '@hagalecrm/shared'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatMoney, formatPhone } from '@/modules/core/lib/format'
import { leadsMessages } from '@/modules/leads/messages'
import { linkClasses } from '@/modules/core/lib/link-classes'
import type { DetailItem } from '@/modules/core/types/detail.types'

export function useContactItems(lead: Lead): DetailItem[] {
  const t = useT(leadsMessages)

  return [
    {
      label: t('phone'),
      value: lead.phone && (
        <a href={`tel:${lead.phone}`} className={`tabular-nums ${linkClasses}`}>
          {formatPhone(lead.phone)}
        </a>
      ),
    },
    {
      label: t('email'),
      value: lead.email && (
        <a href={`mailto:${lead.email}`} className={linkClasses}>
          {lead.email}
        </a>
      ),
    },
    { label: t('company'), value: lead.company },
    { label: t('city'), value: lead.city },
  ]
}

export function useDealItems(lead: Lead): DetailItem[] {
  const t = useT(leadsMessages)
  const { locale } = useLocale()

  return [
    { label: t('value'), value: lead.valueCents === null ? null : formatMoney(lead.valueCents, lead.currency, locale) },
    { label: t('source'), value: lead.source },
    { label: t('campaign'), value: lead.campaign },
    { label: t('origin'), value: t(lead.origin) },
  ]
}
