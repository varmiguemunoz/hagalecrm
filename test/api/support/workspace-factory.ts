import type { INestApplication } from '@nestjs/common'
import { MembershipRepository, OrganizationRepository, type OrganizationStatus, type Role } from '@/modules/workspaces'

export function workspaceFactory(app: INestApplication) {
  const organizations = app.get(OrganizationRepository)
  const memberships = app.get(MembershipRepository)

  return {
    agency: (name: string) => organizations.create({ type: 'agency', name, status: 'active', parentAgencyId: null }),

    crm: (name: string, parentAgencyId: string | null, status: OrganizationStatus = 'active') =>
      organizations.create({ type: 'crm', name, status, parentAgencyId }),

    member: (userId: string, organizationId: string, role: Role) => memberships.save({ userId, organizationId, role }),
  }
}
