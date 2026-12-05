import type { InvitationPreview, WorkspaceRef } from '@hagalecrm/shared'
import { Controller, Get, HttpCode, Param, Post } from '@nestjs/common'
import { AcceptInvitation } from '@/modules/team/application/accept-invitation'
import { PreviewInvitation } from '@/modules/team/application/preview-invitation'
import { CurrentUserId, Public } from '@/shared/infrastructure/http/auth.decorators'
import { toInvitationPreview } from './team.presenter'

@Controller('invitations/:token')
export class InvitationsController {
  constructor(
    private readonly previewInvitation: PreviewInvitation,
    private readonly acceptInvitation: AcceptInvitation,
  ) {}

  @Public()
  @Get()
  async preview(@Param('token') token: string): Promise<InvitationPreview> {
    return toInvitationPreview(await this.previewInvitation.execute(token))
  }

  @Post('accept')
  @HttpCode(200)
  accept(@CurrentUserId() userId: string, @Param('token') token: string): Promise<WorkspaceRef> {
    return this.acceptInvitation.execute(userId, token)
  }
}
