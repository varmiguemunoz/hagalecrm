import { Inject, Injectable } from '@nestjs/common'
import { EnsureUser } from '@/modules/auth/application/ensure-user'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth/ports/user.repository'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

@Injectable()
export class SetMyPhone {
  constructor(
    private readonly ensureUser: EnsureUser,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(userId: string, phone: string | null) {
    return this.unitOfWork.run(async () => {
      const user = await this.ensureUser.execute(userId)
      return this.users.save({ ...user, phone })
    })
  }
}
