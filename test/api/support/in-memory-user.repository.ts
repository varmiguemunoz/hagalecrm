import { type User, UserRepository } from '@/modules/auth'

export class InMemoryUserRepository extends UserRepository {
  private readonly users = new Map<string, User>()

  constructor() {
    super(null as never)
  }

  override async findById(id: string) {
    return this.users.get(id) ?? null
  }

  override async findByIds(ids: string[]) {
    return ids.flatMap((id) => this.users.get(id) ?? [])
  }

  override async save(user: User) {
    this.users.set(user.id, user)
    return user
  }

  override async delete(id: string) {
    this.users.delete(id)
  }
}
