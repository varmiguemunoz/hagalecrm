import { isAgencyRole, type MemberSince, type Role } from '@/modules/organizations/domain/membership'
import { isAgency, type Organization } from '@/modules/organizations/domain/organization'
import { DomainError } from '@/shared/domain/domain-error'

export function assertRoleFitsOrganization(role: Role, organization: Organization) {
  if (isAgency(organization) === isAgencyRole(role)) return
  throw new DomainError('INVALID', 'This role does not exist in this kind of workspace', { reason: 'role_mismatch' })
}

function managerRole(organization: Organization): Role | null {
  if (isAgency(organization)) return 'owner'
  return organization.parentAgencyId ? null : 'admin'
}

export function assertKeepsAManager(organization: Organization, members: MemberSince[], userId: string, nextRole: Role | null) {
  const requiredRole = managerRole(organization)
  if (!requiredRole) return

  const managers = members.filter((member) => member.role === requiredRole)
  const isLastManager = managers.length === 1 && managers[0]?.userId === userId
  if (isLastManager && nextRole !== requiredRole) {
    throw new DomainError('CONFLICT', 'The workspace needs someone in charge', { reason: 'last_owner' })
  }
}

export function findMember(members: MemberSince[], userId: string) {
  const member = members.find((candidate) => candidate.userId === userId)
  if (!member) throw new DomainError('NOT_FOUND', 'This person is not part of the team')
  return member
}
