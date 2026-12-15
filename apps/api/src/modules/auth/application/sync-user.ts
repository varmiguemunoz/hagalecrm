import { Inject, Injectable } from '@nestjs/common'
import type { UserProfile } from '@/modules/auth/domain/user'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth/ports/user.repository'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

@Injectable()
export class SyncUser {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async saveProfile(userId: string, profile: UserProfile): Promise<void> {
    return this.unitOfWork.run(async () => {
      const existingUser = await this.users.findById(userId)
      const createdAt = existingUser?.createdAt ?? new Date()
      await this.users.save({ id: userId, ...profile, phone: existingUser?.phone ?? null, createdAt })
    })
  }

  async remove(userId: string): Promise<void> {
    return this.unitOfWork.run(async () => {
      await this.users.delete(userId)
    })
  }
}
