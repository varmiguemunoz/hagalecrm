import type { CurrentUser, Me } from '@hagalecrm/shared'
import { Controller, Get } from '@nestjs/common'
import { EnsureUser } from '@/modules/auth/application/ensure-user'
import type { User } from '@/modules/auth/domain/user'
import { ListMyWorkspaces } from '@/modules/organizations/application/list-my-workspaces'
import { toMyWorkspacesResponse } from '@/modules/organizations/infrastructure/http/workspace.presenter'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'

@Controller('me')
export class MeController {
  constructor(
    private readonly ensureUser: EnsureUser,
    private readonly listMyWorkspaces: ListMyWorkspaces,
  ) {}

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
