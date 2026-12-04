import type { CurrentUser } from '@hagalecrm/shared'
import { Controller, Get } from '@nestjs/common'
import { EnsureUser } from '@/modules/auth/application/ensure-user'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'

@Controller('me')
export class MeController {
  constructor(private readonly ensureUser: EnsureUser) {}

  @Get()
  async me(@CurrentUserId() userId: string): Promise<CurrentUser> {
    const user = await this.ensureUser.execute(userId)

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      imageUrl: user.imageUrl,
      createdAt: user.createdAt.toISOString(),
    }
  }
}
