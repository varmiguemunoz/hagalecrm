import { isAgencyRole, type MemberSince } from '@/modules/workspaces/domain/membership'

export type MemberSource = 'direct' | 'agency'

export interface WorkspaceMember extends MemberSince {
  source: MemberSource
}

export function membersWithAccess(directMembers: MemberSince[], agencyMembers: MemberSince[]): WorkspaceMember[] {
  const fromAgency = agencyMembers.filter((member) => isAgencyRole(member.role)).map((member) => ({ ...member, source: 'agency' as const }))
  const agencyUserIds = new Set(fromAgency.map((member) => member.userId))
  const direct = directMembers
    .filter((member) => !agencyUserIds.has(member.userId))
    .map((member) => ({ ...member, source: 'direct' as const }))
  return [...fromAgency, ...direct]
}
