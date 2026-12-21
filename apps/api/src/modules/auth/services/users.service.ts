import { Injectable } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { ClerkClient } from '@/modules/auth/clients/clerk.client'
import { UserRepository } from '@/modules/auth/repositories/user.repository'
import type { User, UserProfile } from '@/modules/auth/types/user.types'

@Injectable()
class UsersService {
  constructor(
    private readonly users: UserRepository,
    private readonly clerk: ClerkClient,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  ensure(userId: string): Promise<User> {
    return this.unitOfWork.run(async () => {
      const existingUser = await this.users.findById(userId)
      if (existingUser) return existingUser

      const profile = await this.clerk.getProfile(userId)
      return this.users.save({ id: userId, ...profile, phone: null, createdAt: new Date() })
    })
  }

  setPhone(userId: string, phone: string | null): Promise<User> {
    return this.unitOfWork.run(async () => {
      const user = await this.ensure(userId)
      return this.users.save({ ...user, phone })
    })
  }

  saveProfile(userId: string, profile: UserProfile): Promise<void> {
    return this.unitOfWork.run(async () => {
      const existingUser = await this.users.findById(userId)
      const createdAt = existingUser?.createdAt ?? new Date()
      await this.users.save({ id: userId, ...profile, phone: existingUser?.phone ?? null, createdAt })
    })
  }

  remove(userId: string): Promise<void> {
    return this.unitOfWork.run(async () => {
      await this.users.delete(userId)
    })
  }
}

export { UsersService }
