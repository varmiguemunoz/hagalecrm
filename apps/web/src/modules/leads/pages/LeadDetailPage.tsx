import type { Lead } from '@hagalecrm/shared'
import { useSuspenseQuery } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'
import { LuArchiveX, LuArrowLeft, LuPencil, LuUndo2 } from 'react-icons/lu'
import { Link, useParams } from 'react-router'
import { LeadHistory } from '@/modules/activities'
import { companyPath, directoryMessages } from '@/modules/directory'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatLongDate, formatMoney, formatPhone } from '@/modules/core/utils/format'
import { type DetailItem, DetailList } from '@/modules/leads/components/DetailList'
import { DiscardLeadDialog } from '@/modules/leads/components/DiscardLeadDialog'
import { LeadFormDrawer } from '@/modules/leads/components/LeadFormDrawer'
import { LeadContactLink } from '@/modules/leads/components/LeadContactLink'
import { LeadStageControl } from '@/modules/leads/components/LeadStageControl'
import { LeadStatusBadge } from '@/modules/leads/components/LeadStatusBadge'
import { useRestoreLead } from '@/modules/leads/hooks/leads.mutations'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'
import { useCrmDirectory } from '@/modules/leads/hooks/useCrmDirectory'
import { leadsPath } from '@/modules/leads/lib/lead-paths'
import { leadsMessages } from '@/modules/leads/messages'
import { useCurrentWorkspace } from '@/modules/workspaces'

const linkClasses = 'underline-offset-4 hover:underline'

function useContactItems(lead: Lead): DetailItem[] {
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

function useDealItems(lead: Lead): DetailItem[] {
  const t = useT(leadsMessages)
  const { locale } = useLocale()

  return [
    { label: t('value'), value: lead.valueCents === null ? null : formatMoney(lead.valueCents, lead.currency, locale) },
    { label: t('source'), value: lead.source },
    { label: t('campaign'), value: lead.campaign },
    { label: t('origin'), value: t(lead.origin) },
  ]
}

function DiscardNotice({ lead }: { lead: Lead }) {
  const t = useT(leadsMessages)
  const { locale } = useLocale()
  if (!lead.discard) return null

  const date = formatLongDate(lead.discard.discardedAt, locale)
  return (
    <div className="mb-8 max-w-3xl rounded-ui bg-warning-soft px-4 py-3 text-warning">
      <p className="font-semibold">{t('discardedOn', { date, category: t(lead.discard.category) })}</p>
      {lead.discard.reason && <p className="mt-1 text-sm">{lead.discard.reason}</p>}
    </div>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="title-display text-section-title">
        {title}
      </h2>
      {children}
    </section>
  )
}

export function LeadDetailPage() {
  const t = useT(leadsMessages)
  const { locale } = useLocale()
  const crm = useCurrentWorkspace()
  const { leadId = '' } = useParams()
  const { data: lead } = useSuspenseQuery(leadsQueries.detail(crm.id, leadId))
  const { people, personName, stages } = useCrmDirectory(crm.id)
  const restoreLead = useRestoreLead(crm.id, lead.id)
  const [isEditing, setIsEditing] = useState(false)
  const [isDiscarding, setIsDiscarding] = useState(false)
  const isDiscarded = lead.status === 'discarded'
  const contactItems = useContactItems(lead)
  const dealItems = useDealItems(lead)
  const attributes = Object.entries(lead.attributes).map(([label, value]) => ({ label, value }))

  const statusAction = isDiscarded ? (
    <Button variant="secondary" icon={<LuUndo2 aria-hidden />} isLoading={restoreLead.isPending} onClick={() => restoreLead.mutate()}>
      {t('restore')}
    </Button>
  ) : (
    <Button variant="ghost" icon={<LuArchiveX aria-hidden />} onClick={() => setIsDiscarding(true)}>
      {t('discard')}
    </Button>
  )

  const actions = (
    <>
      {statusAction}
      <Button icon={<LuPencil aria-hidden />} onClick={() => setIsEditing(true)}>
        {t('edit')}
      </Button>
    </>
  )

  return (
    <>
      <Link to={leadsPath(crm.id)} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <LuArrowLeft aria-hidden className="size-4" />
        {t('backToLeads')}
      </Link>
      <PageHeader title={lead.name} actions={actions} />
      <div className="-mt-6 mb-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
        {!isDiscarded && <LeadStageControl crmId={crm.id} lead={lead} stages={stages} />}
        <LeadStatusBadge status={lead.status} />
        <span>{t('ownerLabel', { owner: personName(lead.ownerId) })}</span>
        <span>{t('arrivedOn', { date: formatLongDate(lead.createdAt, locale) })}</span>
      </div>

      <DiscardNotice lead={lead} />

      <div className="grid max-w-5xl gap-10 lg:grid-cols-2">
        <Section id="contact-title" title={t('contactSection')}>
          <DetailList items={contactItems} />
        </Section>
        <Section id="deal-title" title={t('dealSection')}>
          <DetailList items={dealItems} />
        </Section>
        <div className="lg:col-span-2">
          <Section id="attributes-title" title={t('attributesSection')}>
            {attributes.length > 0 ? <DetailList items={attributes} /> : <p className="text-muted">{t('noAttributes')}</p>}
          </Section>
        </div>
        <div className="lg:col-span-2">
          <LeadHistory crmId={crm.id} leadId={lead.id} people={people} />
        </div>
      </div>

      <LeadFormDrawer crmId={crm.id} lead={lead} isOpen={isEditing} onClose={() => setIsEditing(false)} />
      <DiscardLeadDialog crmId={crm.id} lead={lead} isOpen={isDiscarding} onClose={() => setIsDiscarding(false)} />
    </>
  )
}
