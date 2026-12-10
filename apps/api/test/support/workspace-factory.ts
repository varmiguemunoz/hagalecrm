import type { INestApplication } from '@nestjs/common'
import type { Role } from '@/modules/organizations/domain/membership'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { OrganizationStatus } from '@/modules/organizations/domain/organization'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/organizations/domain/organization.repository'

export function workspaceFactory(app: INestApplication) {
  const organizations = app.get<OrganizationRepository>(ORGANIZATION_REPOSITORY)
  const memberships = app.get<MembershipRepository>(MEMBERSHIP_REPOSITORY)

  return {
    agency: (name: string) => organizations.create({ type: 'agency', name, status: 'active', parentAgencyId: null }),

    crm: (name: string, parentAgencyId: string | null, status: OrganizationStatus = 'active') =>
      organizations.create({ type: 'crm', name, status, parentAgencyId }),

    member: (userId: string, organizationId: string, role: Role) => memberships.save({ userId, organizationId, role }),
  }
}
