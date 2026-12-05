import type { UserRepository } from '@/modules/auth/domain/user.repository'
import type { CrmPeople } from '@/modules/leads/domain/crm-people'
import type { WorkspaceMembers } from '@/modules/organizations/domain/workspace-members'

export class MembershipCrmPeople implements CrmPeople {
  constructor(
    private readonly members: WorkspaceMembers,
    private readonly users: UserRepository,
  ) {}

  async list(crmId: string) {
    const members = await this.members.list(crmId)
    const users = await this.users.findByIds(members.map((member) => member.userId))

    return members.map(({ userId }) => {
      const user = users.find((candidate) => candidate.id === userId)
      return { userId, name: user?.name ?? null, email: user?.email ?? null }
    })
  }
}
