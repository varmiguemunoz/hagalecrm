import type { WorkspaceMember } from '@/modules/workspaces'

function idsFrom(members: WorkspaceMember[], source: WorkspaceMember['source']) {
  return members.filter((member) => member.source === source).map((member) => member.userId)
}

function newLeadRecipientIds(members: WorkspaceMember[], chosenAgencyPeople: string[] | null) {
  const crmTeam = idsFrom(members, 'direct')
  const agencyPeople = idsFrom(members, 'agency')
  if (chosenAgencyPeople) return [...crmTeam, ...agencyPeople.filter((userId) => chosenAgencyPeople.includes(userId))]
  return crmTeam.length > 0 ? crmTeam : agencyPeople
}

export { newLeadRecipientIds }
