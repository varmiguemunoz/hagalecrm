import { type WorkspaceRef, workspaceRefSchema } from '@hagalecrm/shared'
import { Body, Controller, HttpCode, Put } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import { SaveLastContext } from '@/modules/organizations/application/save-last-context'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'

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
