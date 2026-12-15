import { type CurrentUser, type Me, type UpdateMyPhone, currentUserSchema, meSchema, updateMyPhoneSchema } from '@hagalecrm/shared'
import { Body, Controller, Get, Put } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { EnsureUser } from '@/modules/auth/application/ensure-user'
import { SetMyPhone } from '@/modules/auth/application/set-my-phone'
import type { User } from '@/modules/auth/domain/user'
import { ListMyWorkspaces, toMyWorkspacesResponse } from '@/modules/workspaces'
import { CurrentUserId } from '@/core/http/auth.decorators'

@ApiTags('Me')
@Controller('me')
export class MeController {
  constructor(
    private readonly ensureUser: EnsureUser,
    private readonly listMyWorkspaces: ListMyWorkspaces,
    private readonly setMyPhone: SetMyPhone,
  ) {}

  @ApiContract({ summary: 'Get the signed-in user and their workspaces', response: meSchema })
  @Get()
  async me(@CurrentUserId() userId: string): Promise<Me> {
    const [user, workspaces] = await Promise.all([this.ensureUser.execute(userId), this.listMyWorkspaces.execute(userId)])
    return { user: toCurrentUser(user), ...toMyWorkspacesResponse(workspaces) }
  }

  @ApiContract({
    summary: 'Save the phone that receives my WhatsApp notifications',
    description: 'Send null to remove it and stop the WhatsApp notifications.',
    response: currentUserSchema,
  })
  @Put('phone')
  async savePhone(@CurrentUserId() userId: string, @Body({ schema: updateMyPhoneSchema }) { phone }: UpdateMyPhone): Promise<CurrentUser> {
    return toCurrentUser(await this.setMyPhone.execute(userId, phone))
  }
}

function toCurrentUser(user: User): CurrentUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    imageUrl: user.imageUrl,
    createdAt: user.createdAt.toISOString(),
  }
}
