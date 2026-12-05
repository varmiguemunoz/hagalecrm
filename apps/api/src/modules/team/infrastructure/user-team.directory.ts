import type { EnsureUser } from '@/modules/auth/application/ensure-user'
import type { User } from '@/modules/auth/domain/user'
import type { UserRepository } from '@/modules/auth/domain/user.repository'
import type { TeamDirectory, TeamPerson } from '@/modules/team/domain/team-directory'

function toPerson({ id, name, email, imageUrl }: User): TeamPerson {
  return { id, name, email, imageUrl }
}

export class UserTeamDirectory implements TeamDirectory {
  constructor(
    private readonly users: UserRepository,
    private readonly ensureUser: EnsureUser,
  ) {}

  async findPeople(userIds: string[]) {
    if (userIds.length === 0) return []
    return (await this.users.findByIds(userIds)).map(toPerson)
  }

  async findSignedInPerson(userId: string) {
    return toPerson(await this.ensureUser.execute(userId))
  }
}
