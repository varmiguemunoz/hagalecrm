import { useQuery } from '@tanstack/react-query'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'
import { leadsMessages } from '@/modules/leads/messages'
import { useT } from '@/modules/core/lib/i18n'

export function useCrmDirectory(crmId: string) {
  const t = useT(leadsMessages)
  const people = useQuery(leadsQueries.people(crmId)).data ?? []
  const stages = useQuery(leadsQueries.stages(crmId)).data ?? []

  const personName = (userId: string | null) => {
    if (!userId) return t('unassigned')
    const person = people.find((candidate) => candidate.userId === userId)
    return person?.name ?? person?.email ?? t('unassigned')
  }

  const stageName = (stageId: string | null) => stages.find((stage) => stage.id === stageId)?.name ?? '—'

  return { people, stages, personName, stageName }
}
