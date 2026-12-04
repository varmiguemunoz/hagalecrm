import type { IdentityProvider } from '@/modules/auth/domain/identity-provider'
import type { User } from '@/modules/auth/domain/user'
import type { UserRepository } from '@/modules/auth/domain/user.repository'

export class EnsureUser {
  constructor(
    private readonly users: UserRepository,
    private readonly identityProvider: IdentityProvider,
  ) {}

  async execute(userId: string): Promise<User> {
    const existingUser = await this.users.findById(userId)
    if (existingUser) return existingUser

    const profile = await this.identityProvider.getProfile(userId)
    return this.users.save({ id: userId, ...profile, createdAt: new Date() })
  }
}
