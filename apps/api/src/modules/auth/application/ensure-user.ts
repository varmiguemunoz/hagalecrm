import { Inject, Injectable } from '@nestjs/common'
import { IDENTITY_PROVIDER, type IdentityProvider } from '@/modules/auth/ports/identity-provider'
import type { User } from '@/modules/auth/domain/user'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth/ports/user.repository'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

@Injectable()
export class EnsureUser {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(IDENTITY_PROVIDER) private readonly identityProvider: IdentityProvider,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(userId: string): Promise<User> {
    return this.unitOfWork.run(async () => {
      const existingUser = await this.users.findById(userId)
      if (existingUser) return existingUser

      const profile = await this.identityProvider.getProfile(userId)
      return this.users.save({ id: userId, ...profile, phone: null, createdAt: new Date() })
    })
  }
}
