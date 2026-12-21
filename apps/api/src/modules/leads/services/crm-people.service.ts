import { Injectable } from '@nestjs/common'
import { UserRepository } from '@/modules/auth'
import { unknownOwner } from '@/modules/leads/errors/lead.errors'
import { WorkspaceMembersRepository } from '@/modules/workspaces'

interface CrmPerson {
  userId: string
  name: string | null
  email: string | null
}

@Injectable()
class CrmPeopleService {
  constructor(
    private readonly members: WorkspaceMembersRepository,
    private readonly users: UserRepository,
  ) {}

  async list(crmId: string): Promise<CrmPerson[]> {
    const members = await this.members.list(crmId)
    const users = await this.users.findByIds(members.map((member) => member.userId))

    return members.map(({ userId }) => {
      const user = users.find((candidate) => candidate.id === userId)
      return { userId, name: user?.name ?? null, email: user?.email ?? null }
    })
  }

  async assertCanOwnLeads(crmId: string, ownerId: string | null) {
    if (!ownerId) return
    const people = await this.list(crmId)
    if (!people.some((person) => person.userId === ownerId)) throw unknownOwner()
  }
}

export { CrmPeopleService, type CrmPerson }
