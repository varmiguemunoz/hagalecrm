import type { Lead } from '@hagalecrm/shared'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { LuUserPlus } from 'react-icons/lu'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { contactPath, directoryMessages, directoryQueries, useLinkLeadToContact } from '@/modules/directory'
import { leadsKeys } from '@/modules/leads/hooks/leads.queries'

export function LeadContactLink({ crmId, lead }: { crmId: string; lead: Lead }) {
  const t = useT(directoryMessages)
  const queryClient = useQueryClient()
  const linkToContact = useLinkLeadToContact(crmId)
  const contactQuery = useQuery({ ...directoryQueries.contact(crmId, lead.contactId ?? ''), enabled: lead.contactId !== null })

  if (lead.contactId) {
    return (
      <Link to={contactPath(crmId, lead.contactId)} className="font-semibold underline-offset-4 hover:underline">
        {contactQuery.data?.contact.name ?? t('linkedContact')}
      </Link>
    )
  }

  const createContact = () =>
    linkToContact.mutate(lead.id, {
      onSuccess: ({ lead: linked }) => {
        queryClient.setQueryData(leadsKeys.detail(crmId, linked.id), linked)
        toast.success(t('contactLinked'))
      },
      onError: () => toast.error(t('linkFailed')),
    })

  return (
    <span className="flex flex-col items-start gap-1.5">
      <Button variant="secondary" size="sm" icon={<LuUserPlus aria-hidden />} isLoading={linkToContact.isPending} onClick={createContact}>
        {t('createContact')}
      </Button>
      <span className="text-sm text-muted">{t('createContactHint')}</span>
    </span>
  )
}
