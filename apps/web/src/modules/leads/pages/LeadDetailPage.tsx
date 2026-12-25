import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { LuArchiveX, LuArrowLeft, LuPencil, LuTrash2, LuUndo2 } from 'react-icons/lu'
import { Link, useParams } from 'react-router'
import { LeadHistory } from '@/modules/activities'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { Section } from '@/modules/core/components/Section'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatLongDate } from '@/modules/core/lib/format'
import { DetailList } from '@/modules/core/components/DetailList'
import { DeleteLeadDialog } from '@/modules/leads/components/dialogs/DeleteLeadDialog'
import { DiscardLeadDialog } from '@/modules/leads/components/dialogs/DiscardLeadDialog'
import { LeadFormDrawer } from '@/modules/leads/components/lead-form/LeadFormDrawer'
import { LeadStageControl } from '@/modules/leads/components/detail/LeadStageControl'
import { LeadStatusBadge } from '@/modules/leads/components/LeadStatusBadge'
import { useRestoreLead } from '@/modules/leads/hooks/leads.mutations'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'
import { useCrmDirectory } from '@/modules/leads/hooks/useCrmDirectory'
import { leadsPath } from '@/modules/leads/lib/lead-paths'
import { leadsMessages } from '@/modules/leads/messages'
import { Can, useCurrentWorkspace } from '@/modules/workspaces'
import { useContactItems, useDealItems } from '@/modules/leads/hooks/useLeadDetailItems'
import { DiscardNotice } from '@/modules/leads/components/detail/DiscardNotice'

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
  const [isDeleting, setIsDeleting] = useState(false)
  const isDiscarded = lead.status === 'discarded'
  const contactItems = useContactItems(lead)
  const dealItems = useDealItems(lead)
  const attributes = Object.entries(lead.attributes).map(([label, value]) => ({ label, value }))

  const statusAction = isDiscarded ? (
    <>
      <Can permission="crm:leads:delete">
        <Button variant="ghost" className="text-danger" icon={<LuTrash2 aria-hidden />} onClick={() => setIsDeleting(true)}>
          {t('deleteForGood')}
        </Button>
      </Can>
      <Button variant="secondary" icon={<LuUndo2 aria-hidden />} isLoading={restoreLead.isPending} onClick={() => restoreLead.mutate()}>
        {t('restore')}
      </Button>
    </>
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

      <div className="grid max-w-5xl grid-cols-1 gap-10 lg:grid-cols-2">
        <Section title={t('contactSection')}>
          <DetailList items={contactItems} />
        </Section>
        <Section title={t('dealSection')}>
          <DetailList items={dealItems} />
        </Section>
        <div className="lg:col-span-2">
          <Section title={t('attributesSection')}>
            {attributes.length > 0 ? <DetailList items={attributes} /> : <p className="text-muted">{t('noAttributes')}</p>}
          </Section>
        </div>
        <div className="lg:col-span-2">
          <LeadHistory crmId={crm.id} leadId={lead.id} people={people} />
        </div>
      </div>

      <LeadFormDrawer crmId={crm.id} lead={lead} isOpen={isEditing} onClose={() => setIsEditing(false)} />
      <DiscardLeadDialog crmId={crm.id} lead={lead} isOpen={isDiscarding} onClose={() => setIsDiscarding(false)} />
      <DeleteLeadDialog crmId={crm.id} lead={lead} isOpen={isDeleting} onClose={() => setIsDeleting(false)} />
    </>
  )
}
