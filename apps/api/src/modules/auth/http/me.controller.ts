import { type CurrentUser, type Me, meSchema } from '@hagalecrm/shared'
import { Controller, Get } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { EnsureUser } from '@/modules/auth/application/ensure-user'
import type { User } from '@/modules/auth/domain/user'
import { ListMyWorkspaces, toMyWorkspacesResponse } from '@/modules/workspaces'
import { CurrentUserId } from '@/core/http/auth.decorators'

@ApiTags('Me')
@Controller('me')
export class MeController {
  constructor(
    private readonly ensureUser: EnsureUser,
    private readonly listMyWorkspaces: ListMyWorkspaces,
  ) {}

  @ApiContract({ summary: 'Get the signed-in user and their workspaces', response: meSchema })
  @Get()
  async me(@CurrentUserId() userId: string): Promise<Me> {
    const [user, workspaces] = await Promise.all([this.ensureUser.execute(userId), this.listMyWorkspaces.execute(userId)])
    return { user: toCurrentUser(user), ...toMyWorkspacesResponse(workspaces) }
  }
}

function toCurrentUser(user: User): CurrentUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    imageUrl: user.imageUrl,
    createdAt: user.createdAt.toISOString(),
  }
}
