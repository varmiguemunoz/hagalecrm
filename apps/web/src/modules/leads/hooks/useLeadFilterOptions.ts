import { leadStatusSchema, UNASSIGNED_OWNER } from '@hagalecrm/shared'
import { useT } from '@/modules/core/lib/i18n'
import { useCrmDirectory } from '@/modules/leads/hooks/useCrmDirectory'
import { leadsMessages } from '@/modules/leads/messages'

export function useLeadFilterOptions(crmId: string) {
  const t = useT(leadsMessages)
  const { people, stages } = useCrmDirectory(crmId)

  return {
    stages: [{ value: '', label: t('allStages') }, ...stages.map((stage) => ({ value: stage.id, label: stage.name }))],
    owners: [
      { value: '', label: t('allOwners') },
      { value: UNASSIGNED_OWNER, label: t('unassigned') },
      ...people.map((person) => ({ value: person.userId, label: person.name ?? person.email ?? person.userId })),
    ],
    statuses: [{ value: '', label: t('allStatuses') }, ...leadStatusSchema.options.map((status) => ({ value: status, label: t(status) }))],
  }
}
