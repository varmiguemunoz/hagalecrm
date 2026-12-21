import { type WorkspaceRef, workspaceRefSchema } from '@hagalecrm/shared'
import { Body, Controller, HttpCode, Put } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { MyWorkspacesService } from '@/modules/workspaces/services/my-workspaces.service'

@ApiTags('Me')
@Controller('me/last-context')
class LastContextController {
  constructor(private readonly myWorkspaces: MyWorkspacesService) {}

  @ApiContract({ summary: 'Remember the last workspace I opened' })
  @Put()
  @HttpCode(204)
  async save(@CurrentUserId() userId: string, @Body({ schema: workspaceRefSchema }) workspace: WorkspaceRef) {
    await this.myWorkspaces.saveLastContext(userId, workspace)
  }
}

export { LastContextController }
