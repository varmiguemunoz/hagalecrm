import { Inject, Injectable } from '@nestjs/common'
import { EnsureUser, type User, USER_REPOSITORY, type UserRepository } from '@/modules/auth'
import type { TeamDirectory, TeamPerson } from '@/modules/team/ports/team-directory'

function toPerson({ id, name, email, imageUrl }: User): TeamPerson {
  return { id, name, email, imageUrl }
}

@Injectable()
export class UserTeamDirectory implements TeamDirectory {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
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
