import type { Lead } from '@hagalecrm/shared'
import { type ReactNode, useId } from 'react'
import { Link } from 'react-router'
import { leadLinkPath } from '@/modules/directory/lib/directory-paths'
import { directoryMessages } from '@/modules/directory/messages'
import { Badge } from '@/modules/core/design-system/Badge'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatMoney } from '@/modules/core/utils/format'

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3">
      <h2 id={titleId} className="title-display text-section-title">
        {title}
      </h2>
      {children}
    </section>
  )
}

export interface Detail {
  label: string
  value: ReactNode
}

export function Details({ items }: { items: Detail[] }) {
  return (
    <dl className="divide-y divide-line rounded-ui border border-line bg-surface">
      {items.map((item) => (
        <div key={item.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
          <dt className="text-sm text-muted">{item.label}</dt>
          <dd className="break-words whitespace-pre-line">{item.value || <span className="text-muted">—</span>}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Opportunities({ crmId, leads }: { crmId: string; leads: Lead[] }) {
  const t = useT(directoryMessages)
  const { locale } = useLocale()
  if (leads.length === 0) return <p className="text-muted">{t('noOpportunities')}</p>

  return (
    <ul className="divide-y divide-line rounded-ui border border-line bg-surface">
      {leads.map((lead) => (
        <li key={lead.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to={leadLinkPath(crmId, lead.id)} className="font-semibold underline-offset-4 hover:underline">
            {lead.name}
          </Link>
          <span className="flex items-center gap-3 text-sm">
            {lead.valueCents !== null && <span className="tabular-nums">{formatMoney(lead.valueCents, lead.currency, locale)}</span>}
            <Badge tone={lead.status === 'won' ? 'success' : lead.status === 'open' ? 'neutral' : 'warning'}>{t(lead.status)}</Badge>
          </span>
        </li>
      ))}
    </ul>
  )
}
