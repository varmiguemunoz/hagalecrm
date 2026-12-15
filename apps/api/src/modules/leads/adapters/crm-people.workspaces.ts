import { Inject, Injectable } from '@nestjs/common'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth'
import type { CrmPeople } from '@/modules/leads/ports/crm-people'
import { WORKSPACE_MEMBERS, type WorkspaceMembers } from '@/modules/workspaces'

@Injectable()
export class MembershipCrmPeople implements CrmPeople {
  constructor(
    @Inject(WORKSPACE_MEMBERS) private readonly members: WorkspaceMembers,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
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
