import { type WorkspaceRef, workspaceRefSchema } from '@hagalecrm/shared'
import { Body, Controller, HttpCode, Put } from '@nestjs/common'
import { SaveLastContext } from '@/modules/organizations/application/save-last-context'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'

@Controller('me/last-context')
export class LastContextController {
  constructor(private readonly saveLastContext: SaveLastContext) {}

  @Put()
  @HttpCode(204)
  async save(@CurrentUserId() userId: string, @Body({ schema: workspaceRefSchema }) workspace: WorkspaceRef) {
    await this.saveLastContext.execute(userId, workspace)
  }
}
