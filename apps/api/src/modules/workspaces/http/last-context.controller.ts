import { type WorkspaceRef, workspaceRefSchema } from '@hagalecrm/shared'
import { Body, Controller, HttpCode, Put } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { SaveLastContext } from '@/modules/workspaces/application/save-last-context'
import { CurrentUserId } from '@/core/http/auth.decorators'

@ApiTags('Me')
@Controller('me/last-context')
export class LastContextController {
  constructor(private readonly saveLastContext: SaveLastContext) {}

  @ApiContract({ summary: 'Remember the last workspace I opened' })
  @Put()
  @HttpCode(204)
  async save(@CurrentUserId() userId: string, @Body({ schema: workspaceRefSchema }) workspace: WorkspaceRef) {
    await this.saveLastContext.execute(userId, workspace)
  }
}
