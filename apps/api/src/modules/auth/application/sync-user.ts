import type { UserProfile } from '@/modules/auth/domain/user'
import type { UserRepository } from '@/modules/auth/domain/user.repository'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export class SyncUser {
  constructor(
    private readonly users: UserRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async saveProfile(userId: string, profile: UserProfile): Promise<void> {
    return this.unitOfWork.run(async () => {
      const existingUser = await this.users.findById(userId)
      const createdAt = existingUser?.createdAt ?? new Date()
      await this.users.save({ id: userId, ...profile, createdAt })
    })
  }

  async remove(userId: string): Promise<void> {
    return this.unitOfWork.run(async () => {
      await this.users.delete(userId)
    })
  }
}
