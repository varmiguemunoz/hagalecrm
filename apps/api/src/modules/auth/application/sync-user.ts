import type { UserProfile } from '@/modules/auth/domain/user'
import type { UserRepository } from '@/modules/auth/domain/user.repository'

export class SyncUser {
  constructor(private readonly users: UserRepository) {}

  async saveProfile(userId: string, profile: UserProfile): Promise<void> {
    const existingUser = await this.users.findById(userId)
    const createdAt = existingUser?.createdAt ?? new Date()
    await this.users.save({ id: userId, ...profile, createdAt })
  }

  async remove(userId: string): Promise<void> {
    await this.users.delete(userId)
  }
}
