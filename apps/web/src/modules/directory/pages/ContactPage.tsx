import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { LeadsHistory } from '@/modules/activities'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { formatPhone } from '@/modules/core/lib/format'
import { linkClasses } from '@/modules/core/lib/link-classes'
import { DetailList } from '@/modules/core/components/DetailList'
import { directoryQueries } from '@/modules/directory/hooks/directory.queries'
import { companyPath } from '@/modules/directory/lib/directory-paths'
import { directoryMessages } from '@/modules/directory/messages'
import { crmPeopleQuery, useCurrentWorkspace } from '@/modules/workspaces'
import { Section } from '@/modules/core/components/Section'
import { Opportunities } from '@/modules/directory/components/Opportunities'

export function ContactPage() {
  const t = useT(directoryMessages)
  const crm = useCurrentWorkspace()
  const { contactId = '' } = useParams()
  const { data } = useSuspenseQuery(directoryQueries.contact(crm.id, contactId))
  const people = useQuery(crmPeopleQuery(crm.id)).data ?? []
  const { contact, company, leads } = data

  const details = [
    {
      label: t('email'),
      value: contact.email && (
        <a href={`mailto:${contact.email}`} className={linkClasses}>
          {contact.email}
        </a>
      ),
    },
    {
      label: t('phone'),
      value: contact.phone && (
        <a href={`tel:${contact.phone}`} className={`tabular-nums ${linkClasses}`}>
          {formatPhone(contact.phone)}
        </a>
      ),
    },
    { label: t('jobTitle'), value: contact.jobTitle },
    {
      label: t('company'),
      value: company && (
        <Link to={companyPath(crm.id, company.id)} className={`font-semibold ${linkClasses}`}>
          {company.name}
        </Link>
      ),
    },
    { label: t('notes'), value: contact.notes },
  ]

  return (
    <>
      <PageHeader title={contact.name} description={[contact.jobTitle, company?.name].filter(Boolean).join(' · ') || t('contactTitle')} />
      <div className="grid max-w-5xl gap-10 lg:grid-cols-2">
        <Section title={t('details')}>
          <DetailList items={details} />
        </Section>
        <Section title={t('opportunities')}>
          <Opportunities crmId={crm.id} leads={leads} />
        </Section>
        <div className="lg:col-span-2">
          <Section title={t('history')}>
            <LeadsHistory crmId={crm.id} leadIds={leads.map((lead) => lead.id)} people={people} />
          </Section>
        </div>
      </div>
    </>
  )
}
