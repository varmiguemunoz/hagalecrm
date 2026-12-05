import type { UserRepository } from '@/modules/auth/domain/user.repository'
import type { CrmPeople } from '@/modules/leads/domain/crm-people'
import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'

export class MembershipCrmPeople implements CrmPeople {
  constructor(
    private readonly memberships: MembershipRepository,
    private readonly users: UserRepository,
  ) {}

  async list(crmId: string) {
    const memberships = await this.memberships.listByOrganization(crmId)
    const users = await this.users.findByIds(memberships.map((membership) => membership.userId))

    return memberships.map(({ userId }) => {
      const user = users.find((candidate) => candidate.id === userId)
      return { userId, name: user?.name ?? null, email: user?.email ?? null }
    })
  }
}
