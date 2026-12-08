import type { IdentityProvider } from '@/modules/auth/domain/identity-provider'
import type { User } from '@/modules/auth/domain/user'
import type { UserRepository } from '@/modules/auth/domain/user.repository'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export class EnsureUser {
  constructor(
    private readonly users: UserRepository,
    private readonly identityProvider: IdentityProvider,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(userId: string): Promise<User> {
    return this.unitOfWork.run(async () => {
      const existingUser = await this.users.findById(userId)
      if (existingUser) return existingUser

      const profile = await this.identityProvider.getProfile(userId)
      return this.users.save({ id: userId, ...profile, createdAt: new Date() })
    })
  }
}
