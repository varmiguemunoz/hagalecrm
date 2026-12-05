import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { formatPhone } from '@/modules/core/utils/format'
import { Details, Opportunities, Section } from '@/modules/directory/components/DirectorySections'
import { directoryQueries } from '@/modules/directory/hooks/directory.queries'
import { contactPath } from '@/modules/directory/lib/directory-paths'
import { directoryMessages } from '@/modules/directory/messages'
import { useCurrentWorkspace } from '@/modules/workspaces'

const linkClasses = 'underline-offset-4 hover:underline'

function websiteHref(website: string) {
  return /^https?:\/\//i.test(website) ? website : `https://${website}`
}

export function CompanyPage() {
  const t = useT(directoryMessages)
  const crm = useCurrentWorkspace()
  const { companyId = '' } = useParams()
  const { data } = useSuspenseQuery(directoryQueries.company(crm.id, companyId))
  const { company, contacts, leads } = data

  const details = [
    {
      label: t('website'),
      value: company.website && (
        <a href={websiteHref(company.website)} target="_blank" rel="noreferrer" className={linkClasses}>
          {company.website}
        </a>
      ),
    },
    { label: t('phone'), value: company.phone && formatPhone(company.phone) },
    { label: t('city'), value: company.city },
    { label: t('notes'), value: company.notes },
  ]

  return (
    <>
      <PageHeader title={company.name} description={t('companyTitle')} />
      <div className="grid max-w-5xl gap-10 lg:grid-cols-2">
        <Section title={t('details')}>
          <Details items={details} />
        </Section>
        <Section title={t('contacts')}>
          {contacts.length === 0 ? (
            <p className="text-muted">{t('noContacts')}</p>
          ) : (
            <ul className="divide-y divide-line rounded-ui border border-line bg-surface">
              {contacts.map((contact) => (
                <li key={contact.id} className="flex flex-col px-4 py-3">
                  <Link to={contactPath(crm.id, contact.id)} className={`font-semibold ${linkClasses}`}>
                    {contact.name}
                  </Link>
                  {contact.jobTitle && <span className="text-sm text-muted">{contact.jobTitle}</span>}
                </li>
              ))}
            </ul>
          )}
        </Section>
        <div className="lg:col-span-2">
          <Section title={t('opportunities')}>
            <Opportunities crmId={crm.id} leads={leads} />
          </Section>
        </div>
      </div>
    </>
  )
}
