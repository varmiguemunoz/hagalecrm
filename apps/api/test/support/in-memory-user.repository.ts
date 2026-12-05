import type { User } from '@/modules/auth/domain/user'
import type { UserRepository } from '@/modules/auth/domain/user.repository'

export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<string, User>()

  async findById(id: string) {
    return this.users.get(id) ?? null
  }

  async findByIds(ids: string[]) {
    return ids.flatMap((id) => this.users.get(id) ?? [])
  }

  async save(user: User) {
    this.users.set(user.id, user)
    return user
  }

  async delete(id: string) {
    this.users.delete(id)
  }
}
