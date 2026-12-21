import { type CurrentUser, type Me, type UpdateMyPhone, currentUserSchema, meSchema, updateMyPhoneSchema } from '@hagalecrm/shared'
import { Body, Controller, Get, Put } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { toCurrentUser } from '@/modules/auth/responses/user.response'
import { UsersService } from '@/modules/auth/services/users.service'
import { MyWorkspacesService, toMyWorkspacesResponse } from '@/modules/workspaces'

@ApiTags('Me')
@Controller('me')
class MeController {
  constructor(
    private readonly users: UsersService,
    private readonly myWorkspaces: MyWorkspacesService,
  ) {}

  @ApiContract({ summary: 'Get the signed-in user and their workspaces', response: meSchema })
  @Get()
  async me(@CurrentUserId() userId: string): Promise<Me> {
    const [user, workspaces] = await Promise.all([this.users.ensure(userId), this.myWorkspaces.list(userId)])
    return { user: toCurrentUser(user), ...toMyWorkspacesResponse(workspaces) }
  }

  @ApiContract({
    summary: 'Save the phone that receives my WhatsApp notifications',
    description: 'Send null to remove it and stop the WhatsApp notifications.',
    response: currentUserSchema,
  })
  @Put('phone')
  async savePhone(@CurrentUserId() userId: string, @Body({ schema: updateMyPhoneSchema }) { phone }: UpdateMyPhone): Promise<CurrentUser> {
    return toCurrentUser(await this.users.setPhone(userId, phone))
  }
}

export { MeController }
