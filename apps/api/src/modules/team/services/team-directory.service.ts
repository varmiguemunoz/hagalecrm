import { Injectable } from '@nestjs/common'
import { type User, UserRepository, UsersService } from '@/modules/auth'
import type { TeamPerson } from '@/modules/team/types/team.types'

function toPerson({ id, name, email, imageUrl }: User): TeamPerson {
  return { id, name, email, imageUrl }
}

@Injectable()
class TeamDirectoryService {
  constructor(
    private readonly users: UserRepository,
    private readonly usersService: UsersService,
  ) {}

  async findPeople(userIds: string[]): Promise<TeamPerson[]> {
    if (userIds.length === 0) return []
    return (await this.users.findByIds(userIds)).map(toPerson)
  }

  async findSignedInPerson(userId: string): Promise<TeamPerson> {
    return toPerson(await this.usersService.ensure(userId))
  }
}

export { TeamDirectoryService }
