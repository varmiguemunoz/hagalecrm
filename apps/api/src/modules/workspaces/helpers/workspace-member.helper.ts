import { isAgencyRole } from '@/modules/workspaces/helpers/membership.helper'
import type { MemberSince } from '@/modules/workspaces/types/membership.types'
import type { WorkspaceMember } from '@/modules/workspaces/types/workspace-member.types'

function membersWithAccess(directMembers: MemberSince[], agencyMembers: MemberSince[]): WorkspaceMember[] {
  const fromAgency = agencyMembers.filter((member) => isAgencyRole(member.role)).map((member) => ({ ...member, source: 'agency' as const }))
  const agencyUserIds = new Set(fromAgency.map((member) => member.userId))
  const direct = directMembers
    .filter((member) => !agencyUserIds.has(member.userId))
    .map((member) => ({ ...member, source: 'direct' as const }))
  return [...fromAgency, ...direct]
}

export { membersWithAccess }
