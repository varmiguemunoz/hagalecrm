import type { Lead } from '@hagalecrm/shared'
import { Link } from 'react-router'
import { companyPath, directoryMessages } from '@/modules/directory'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatMoney, formatPhone } from '@/modules/core/lib/format'
import { LeadContactLink } from '@/modules/leads/components/detail/LeadContactLink'
import { leadsMessages } from '@/modules/leads/messages'
import { linkClasses } from '@/modules/core/lib/link-classes'
import type { DetailItem } from '@/modules/core/types/detail.types'

export function useContactItems(lead: Lead): DetailItem[] {
  const t = useT(leadsMessages)
  const tDirectory = useT(directoryMessages)
  const company = lead.companyId ? (
    <Link to={companyPath(lead.crmId, lead.companyId)} className={`font-semibold ${linkClasses}`}>
      {lead.company ?? tDirectory('company')}
    </Link>
  ) : (
    lead.company
  )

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
    { label: tDirectory('contactOfLead'), value: <LeadContactLink crmId={lead.crmId} lead={lead} /> },
    { label: t('company'), value: company },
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
